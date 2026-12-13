import { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Mic, MicOff, Upload, X, Loader2, ArrowLeft } from 'lucide-react'
import { vendorService } from '@/services/vendorService'
import { marketplaceService } from '@/services/marketplaceService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/hooks/useToast'
import { extractApiError } from '@/lib/axios'

const productSchema = z.object({
  name: z.string().min(2, 'Product name required'),
  description: z.string().optional(),
  categoryId: z.string().min(1, 'Select a category'),
  unit: z.enum(['KG', 'GRAM', 'LITRE', 'PIECE', 'PACKET', 'DOZEN']),
  price: z.number().positive('Price must be positive'),
  discountPrice: z.number().positive().optional().nullable(),
  stockQuantity: z.number().int().min(0, 'Stock cannot be negative'),
  minOrderQuantity: z.number().int().min(1).default(1),
  maxOrderQuantity: z.number().int().optional().nullable(),
  lowStockThreshold: z.number().int().min(1).default(5),
  expiryDate: z.string().optional(),
  tags: z.string().optional(),
})

type ProductForm = z.infer<typeof productSchema>

export default function AddEditProduct() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [uploadingImage, setUploadingImage] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [voiceTranscript, setVoiceTranscript] = useState('')
  const recognitionRef = useRef<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: marketplaceService.getCategories })

  const { data: existingProduct } = useQuery({
    queryKey: ['vendor-product', id],
    queryFn: () => vendorService.getProducts({ search: '' }).then(r => r.content.find(p => p.id === id)),
    enabled: isEdit,
  })

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: { unit: 'KG', minOrderQuantity: 1, lowStockThreshold: 5 },
  })

  useEffect(() => {
    if (existingProduct) {
      reset({
        name: existingProduct.name,
        description: existingProduct.description,
        categoryId: existingProduct.categoryId,
        unit: existingProduct.unit,
        price: existingProduct.price,
        discountPrice: existingProduct.discountPrice,
        stockQuantity: existingProduct.stockQuantity,
        minOrderQuantity: existingProduct.minOrderQuantity,
        maxOrderQuantity: existingProduct.maxOrderQuantity,
        lowStockThreshold: existingProduct.lowStockThreshold,
        expiryDate: existingProduct.expiryDate,
        tags: existingProduct.tags?.join(', '),
      })
      setImageUrls(existingProduct.imageUrls ?? [])
    }
  }, [existingProduct, reset])

  const mutation = useMutation({
    mutationFn: (data: ProductForm) => {
      const payload = {
        ...data,
        imageUrls,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
        discountPrice: data.discountPrice ?? undefined,
        maxOrderQuantity: data.maxOrderQuantity ?? undefined,
      }
      return isEdit ? vendorService.updateProduct(id!, payload) : vendorService.createProduct(payload)
    },
    onSuccess: () => {
      toast({ title: isEdit ? 'Product updated' : 'Product created', variant: 'success' })
      qc.invalidateQueries({ queryKey: ['vendor-products'] })
      navigate('/vendor/products')
    },
    onError: (err) => toast({ title: 'Error', description: extractApiError(err), variant: 'destructive' }),
  })

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const url = await vendorService.uploadProductImage(file)
      setImageUrls(prev => [...prev, url])
    } catch (err) {
      toast({ title: 'Upload failed', description: extractApiError(err), variant: 'destructive' })
    } finally {
      setUploadingImage(false)
    }
  }

  // Voice listing feature (Tamil + English)
  const startVoiceListing = () => {
    const SpeechRecognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast({ title: 'Voice not supported', description: 'Use the text form to add products.', variant: 'warning' })
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'ta-IN'
    recognition.continuous = false
    recognition.interimResults = true
    recognitionRef.current = recognition

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join('')
      setVoiceTranscript(transcript)
    }

    recognition.onend = () => {
      setIsListening(false)
      parseVoiceTranscript(voiceTranscript)
    }

    recognition.onerror = () => {
      setIsListening(false)
      toast({ title: 'Voice error', description: 'Could not capture voice input.', variant: 'destructive' })
    }

    recognition.start()
    setIsListening(true)
  }

  const stopVoiceListing = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  const parseVoiceTranscript = (text: string) => {
    // Simple parser for Tamil/English product descriptions
    // e.g., "ஒரு கிலோ தக்காளி முப்பது ரூபாய்" or "1 kg tomato 30 rupees"
    const lowerText = text.toLowerCase()

    // Extract price (₹ or rupee/rupees/ரூபாய்)
    const priceMatch = lowerText.match(/(\d+(?:\.\d+)?)\s*(?:rupee|rupees|rs|₹|ரூபாய்)/)
    if (priceMatch) setValue('price', parseFloat(priceMatch[1]))

    // Extract unit
    if (lowerText.includes('கிலோ') || lowerText.includes('kilo') || lowerText.includes('kg')) setValue('unit', 'KG')
    else if (lowerText.includes('கிராம்') || lowerText.includes('gram')) setValue('unit', 'GRAM')
    else if (lowerText.includes('லிட்டர்') || lowerText.includes('litre') || lowerText.includes('liter')) setValue('unit', 'LITRE')
    else if (lowerText.includes('பீஸ்') || lowerText.includes('piece')) setValue('unit', 'PIECE')
    else if (lowerText.includes('பாக்கெட்') || lowerText.includes('packet')) setValue('unit', 'PACKET')

    // Extract product name (last remaining words after removing numbers and units)
    const cleanText = text
      .replace(/\d+/g, '')
      .replace(/கிலோ|kg|kilo|gram|கிராம்|litre|liter|rupee|rupees|ரூபாய்|rs|piece|packet/gi, '')
      .trim()
    if (cleanText) setValue('name', cleanText)

    if (text) {
      toast({ title: 'Voice captured', description: 'Review and confirm the product details.', variant: 'success' })
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-ivory-200 rounded-xl transition-colors">
          <ArrowLeft className="h-5 w-5 text-earth-700" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-earth-800">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-muted text-sm">Fill in the product details below</p>
        </div>
      </div>

      {/* Voice listing */}
      <Card className="mb-6 border-dashed border-2 border-forest-200">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-earth-800">Tamil Voice Product Listing</h3>
              <p className="text-xs text-muted">Speak in Tamil or English to auto-fill the form</p>
            </div>
            <Button
              type="button"
              variant={isListening ? 'destructive' : 'default'}
              size="sm"
              onClick={isListening ? stopVoiceListing : startVoiceListing}
            >
              {isListening ? <><MicOff className="h-4 w-4 mr-1" /> Stop</> : <><Mic className="h-4 w-4 mr-1" /> Start Voice</>}
            </Button>
          </div>
          {voiceTranscript && (
            <div className="bg-forest-50 border border-forest-100 rounded-xl p-3">
              <p className="text-xs font-medium text-forest-700 mb-1">Transcript:</p>
              <p className="text-sm text-earth-800 font-tamil">{voiceTranscript}</p>
              <p className="text-xs text-muted mt-1">Review the form below and confirm before saving.</p>
            </div>
          )}
          {isListening && (
            <div className="flex items-center gap-2 mt-3 text-red-500">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium">Listening... Speak now</span>
            </div>
          )}
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))}>
        <Card className="mb-4">
          <CardHeader><CardTitle>Product Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Input label="Product Name *" placeholder="e.g., Fresh Tomatoes" error={errors.name?.message} {...register('name')} />
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">Description</label>
              <textarea
                className="input-base resize-none"
                rows={3}
                placeholder="Describe the product..."
                {...register('description')}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">Category *</label>
                <select className="input-base" {...register('categoryId')}>
                  <option value="">Select category</option>
                  {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.categoryId && <p className="mt-1 text-xs text-red-500">{errors.categoryId.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-earth-700 mb-1.5">Unit *</label>
                <select className="input-base" {...register('unit')}>
                  <option value="KG">Kilogram</option>
                  <option value="GRAM">Gram</option>
                  <option value="LITRE">Litre</option>
                  <option value="PIECE">Piece</option>
                  <option value="PACKET">Packet</option>
                  <option value="DOZEN">Dozen</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader><CardTitle>Pricing & Stock</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price (₹) *"
                type="number"
                step="0.01"
                placeholder="30.00"
                error={errors.price?.message}
                {...register('price', { valueAsNumber: true })}
              />
              <Input
                label="Discount Price (₹)"
                type="number"
                step="0.01"
                placeholder="Optional"
                error={errors.discountPrice?.message}
                {...register('discountPrice', { valueAsNumber: true, setValueAs: v => v === '' ? null : Number(v) })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Stock Quantity *"
                type="number"
                placeholder="100"
                error={errors.stockQuantity?.message}
                {...register('stockQuantity', { valueAsNumber: true })}
              />
              <Input
                label="Low Stock Threshold *"
                type="number"
                placeholder="5"
                hint="Alert when stock falls below this"
                error={errors.lowStockThreshold?.message}
                {...register('lowStockThreshold', { valueAsNumber: true })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Min Order Qty" type="number" placeholder="1" {...register('minOrderQuantity', { valueAsNumber: true })} />
              <Input label="Max Order Qty" type="number" placeholder="Optional" {...register('maxOrderQuantity', { valueAsNumber: true, setValueAs: v => v === '' ? null : Number(v) })} />
            </div>
            <Input label="Expiry Date" type="date" {...register('expiryDate')} />
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader><CardTitle>Product Images</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 mb-4">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative w-20 h-20">
                  <img src={url} alt="" className="w-full h-full object-cover rounded-xl border border-ivory-200" />
                  <button
                    type="button"
                    onClick={() => setImageUrls(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-20 border-2 border-dashed border-ivory-300 rounded-xl flex flex-col items-center justify-center hover:border-forest-400 transition-colors text-muted hover:text-forest-600"
              >
                {uploadingImage ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
                <span className="text-xs mt-1">{uploadingImage ? 'Uploading' : 'Add'}</span>
              </button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <p className="text-xs text-muted">Upload product images (JPG, PNG up to 5MB each)</p>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader><CardTitle>Tags</CardTitle></CardHeader>
          <CardContent>
            <Input label="Tags (comma-separated)" placeholder="fresh, local, organic" {...register('tags')} />
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" loading={mutation.isPending} className="flex-1">
            {isEdit ? 'Update Product' : 'Create Product'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </form>
    </div>
  )
}
