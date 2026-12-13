package com.gramconnect.config;

import com.gramconnect.entity.*;
import com.gramconnect.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Seeds demo data into MongoDB Atlas on first startup.
 * Skips entirely if users already exist (idempotent).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository               userRepository;
    private final VendorProfileRepository      vendorProfileRepository;
    private final DeliveryPartnerProfileRepository deliveryPartnerProfileRepository;
    private final VillageRepository            villageRepository;
    private final VendorCategoryRepository     vendorCategoryRepository;
    private final ProductCategoryRepository    productCategoryRepository;
    private final ProductRepository            productRepository;
    private final AddressRepository            addressRepository;
    private final PasswordEncoder              passwordEncoder;

    private record SeedCategory(String name, String description, int displayOrder) {}

    private record SeedProduct(
            String name,
            String vendorId,
            String categoryName,
            Product.Unit unit,
            int price,
            Integer discountPrice,
            int stock,
            int displayOrder,
            String imageUrl,
            String description
    ) {}

    private static final String VENDOR_1_ID = "000000000000100000000001";
    private static final String VENDOR_2_ID = "000000000000100000000002";

    private static final List<SeedCategory> CATEGORIES = List.of(
            new SeedCategory("Vegetables",    "Fresh farm vegetables",         1),
            new SeedCategory("Fruits",        "Fresh seasonal fruits",         2),
            new SeedCategory("Dairy",         "Fresh milk, curd and ghee",     3),
            new SeedCategory("Grocery",       "Daily grocery and staples",     4),
            new SeedCategory("Flowers",       "Fresh pooja and garland flowers", 5),
            new SeedCategory("Farm Products", "Direct from farm produce",      6),
            new SeedCategory("Leafy Greens",  "Spinach, methi and coriander",  7),
            new SeedCategory("Rice & Grains", "Rice, wheat and millets",       8),
            new SeedCategory("Pulses & Dals", "All types of dals",             9),
            new SeedCategory("Spices",        "Whole and ground spices",      10),
            new SeedCategory("Oil & Ghee",    "Cold-pressed oils and ghee",   11)
    );

    private static final List<SeedProduct> CATALOG = List.of(
            // Vegetables
            new SeedProduct("Fresh Tomatoes",    VENDOR_1_ID, "Vegetables",    Product.Unit.KG,     40,   35,  50,  1, "/images/products/fresh-tomatoes.jpg",   "Farm-fresh ripe red tomatoes harvested daily."),
            new SeedProduct("Green Chillies",    VENDOR_1_ID, "Vegetables",    Product.Unit.KG,     60, null,  20,  2, "/images/products/green-chillies.jpg",   "Crisp spicy village green chillies."),
            new SeedProduct("Brinjal",           VENDOR_1_ID, "Vegetables",    Product.Unit.KG,     30, null,  40,  3, "/images/products/brinjal.jpg",          "Tender purple brinjals ideal for sambar and fry."),
            new SeedProduct("Drumstick",         VENDOR_1_ID, "Vegetables",    Product.Unit.KG,     50,   45,  25,  4, "/images/products/drumstick.svg",        "Fresh green moringa drumsticks rich in nutrients."),
            new SeedProduct("Ladies Finger",     VENDOR_1_ID, "Vegetables",    Product.Unit.KG,     45, null,  30,  5, "/images/products/ladies-finger.svg",    "Young tender okra pods picked fresh."),
            new SeedProduct("Onions",            VENDOR_1_ID, "Vegetables",    Product.Unit.KG,     35,   30, 100,  6, "/images/products/onions.jpg",           "Aromatic red onions from local farms."),
            new SeedProduct("Garlic",            VENDOR_1_ID, "Vegetables",    Product.Unit.KG,    150,  130,  15,  7, "/images/products/garlic.svg",           "Strong-flavour country garlic bulbs."),
            new SeedProduct("Ginger",            VENDOR_1_ID, "Vegetables",    Product.Unit.KG,    120, null,  10,  8, "/images/products/ginger.svg",           "Fresh aromatic farm ginger roots."),

            // Leafy Greens
            new SeedProduct("Spinach",           VENDOR_1_ID, "Leafy Greens",  Product.Unit.PIECE,  10, null, 100,  9, "/images/products/spinach.jpg",          "Fresh green spinach bunch harvested in the morning."),
            new SeedProduct("Coriander Leaves",  VENDOR_1_ID, "Leafy Greens",  Product.Unit.PIECE,   5, null, 200, 10, "/images/products/coriander-leaves.jpg", "Fragrant freshly cut coriander bunch."),

            // Fruits
            new SeedProduct("Fresh Bananas",     VENDOR_1_ID, "Fruits",        Product.Unit.DOZEN,  50,   45,  60, 11, "/images/products/fresh-bananas.svg",    "Naturally ripened sweet village bananas."),
            new SeedProduct("Alphonso Mangoes",  VENDOR_1_ID, "Fruits",        Product.Unit.KG,    160,  140,  35, 12, "/images/products/alphonso-mangoes.svg", "Juicy sweet seasonal mangoes."),
            new SeedProduct("Red Pomegranate",   VENDOR_1_ID, "Fruits",        Product.Unit.KG,    180,  160,  25, 13, "/images/products/red-pomegranate.svg",  "Sweet ruby-red pomegranates rich in antioxidants."),
            new SeedProduct("Sweet Guava",       VENDOR_1_ID, "Fruits",        Product.Unit.KG,     70, null,  40, 14, "/images/products/sweet-guava.svg",      "Crisp farm-grown pink guavas."),
            new SeedProduct("Fresh Papaya",      VENDOR_1_ID, "Fruits",        Product.Unit.PIECE,  45, null,  30, 15, "/images/products/fresh-papaya.svg",     "Ripe sweet papaya ready to eat."),

            // Dairy
            new SeedProduct("Fresh Cow Milk",    VENDOR_2_ID, "Dairy",         Product.Unit.LITRE,  50, null, 100, 16, "/images/products/fresh-cow-milk.jpg",   "Pure morning-milked farm cow milk."),
            new SeedProduct("Curd",              VENDOR_2_ID, "Dairy",         Product.Unit.KG,     60, null,  30, 17, "/images/products/curd.jpg",             "Thick creamy homemade village curd."),
            new SeedProduct("Pure Ghee",         VENDOR_2_ID, "Dairy",         Product.Unit.LITRE, 650,  600,  10, 18, "/images/products/pure-ghee.jpg",        "Traditional slow-churned pure cow ghee."),

            // Grocery
            new SeedProduct("Palm Jaggery (Karupatti)", VENDOR_2_ID, "Grocery", Product.Unit.KG,   180,  165,  40, 19, "/images/products/palm-jaggery.svg",     "Unrefined natural palm jaggery blocks."),
            new SeedProduct("Tamarind",          VENDOR_2_ID, "Grocery",       Product.Unit.KG,    140, null,  35, 20, "/images/products/tamarind.svg",         "Desi seedless tangy tamarind."),
            new SeedProduct("Sea Salt (Kalluppu)", VENDOR_2_ID, "Grocery",     Product.Unit.KG,     25, null, 120, 21, "/images/products/sea-salt.svg",         "Natural sun-dried crystal sea salt."),
            new SeedProduct("Idli Rava",         VENDOR_2_ID, "Grocery",       Product.Unit.KG,     60, null,  80, 22, "/images/products/idli-rava.svg",        "Coarse-ground rice rava for soft idlis."),

            // Rice & Grains
            new SeedProduct("Boiled Rice",       VENDOR_2_ID, "Rice & Grains", Product.Unit.KG,     45, null, 500, 23, "/images/products/boiled-rice.svg",      "Aged parboiled rice for daily meals."),
            new SeedProduct("Raw Rice",          VENDOR_2_ID, "Rice & Grains", Product.Unit.KG,     50, null, 300, 24, "/images/products/raw-rice.svg",         "Fine-grain raw sona masoori rice."),

            // Pulses & Dals
            new SeedProduct("Toor Dal",          VENDOR_2_ID, "Pulses & Dals", Product.Unit.KG,    120,  110,  50, 25, "/images/products/toor-dal.jpg",         "Unpolished farm-grade yellow toor dal."),

            // Spices
            new SeedProduct("Red Chilli Powder", VENDOR_2_ID, "Spices",        Product.Unit.KG,    180, null,  20, 26, "/images/products/red-chilli-powder.jpg","Sun-dried stone-ground red chilli powder."),
            new SeedProduct("Turmeric Powder",   VENDOR_2_ID, "Spices",        Product.Unit.KG,    150, null,  15, 27, "/images/products/turmeric-powder.jpg",  "High-curcumin pure village turmeric powder."),
            new SeedProduct("Coriander Powder",  VENDOR_2_ID, "Spices",        Product.Unit.KG,    100, null,  20, 28, "/images/products/coriander-powder.jpg", "Freshly roasted and ground coriander powder."),

            // Oil & Ghee
            new SeedProduct("Coconut Oil",       VENDOR_2_ID, "Oil & Ghee",    Product.Unit.LITRE, 220,  200,  25, 29, "/images/products/coconut-oil.svg",      "Cold-pressed pure virgin coconut oil."),

            // Flowers
            new SeedProduct("Fresh Jasmine (Mallipoo)", VENDOR_1_ID, "Flowers", Product.Unit.PACKET, 60,  50,  45, 30, "/images/products/fresh-jasmine.svg",    "Fragrant freshly strung Madurai jasmine."),
            new SeedProduct("Marigold Garland",  VENDOR_1_ID, "Flowers",       Product.Unit.PIECE,  40, null,  30, 31, "/images/products/marigold-garland.svg", "Handcrafted orange and yellow marigold garland."),
            new SeedProduct("Fresh Red Roses",   VENDOR_1_ID, "Flowers",       Product.Unit.PACKET, 80,   70,  25, 32, "/images/products/fresh-red-roses.svg",  "Freshly picked red pooja roses."),

            // Farm Products
            new SeedProduct("Country Eggs (Nattu Kozhi)", VENDOR_1_ID, "Farm Products", Product.Unit.DOZEN, 96, 84, 30, 33, "/images/products/country-eggs.svg", "Free-range farm-fresh country eggs."),
            new SeedProduct("Wild Forest Honey", VENDOR_1_ID, "Farm Products", Product.Unit.LITRE, 320,  290,  15, 34, "/images/products/wild-forest-honey.svg","Pure raw multifloral forest honey."),
            new SeedProduct("Cold-Pressed Groundnut Oil", VENDOR_1_ID, "Farm Products", Product.Unit.LITRE, 240, 220, 20, 35, "/images/products/groundnut-oil.svg", "Wood-pressed chekku groundnut oil."),
            new SeedProduct("Organic Vermicompost", VENDOR_1_ID, "Farm Products", Product.Unit.KG, 150, null, 50, 36, "/images/products/organic-vermicompost.svg","Nutrient-rich natural farm vermicompost.")
    );

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            Map<String, ProductCategory> categoriesByName = ensureCategories();
            ensureCatalogProducts(categoriesByName);
            log.info("Seed data verified & synced.");
            return;
        }

        log.info("Seeding demo data...");

        // ── Villages ──────────────────────────────────────────────────────────
        Village karaikudi   = save(village("Karaikudi",      "Sivaganga",   "630001", 10.0763, 78.7807));
        Village devakottai  = save(village("Devakottai",     "Sivaganga",   "630303",  9.9477, 78.8260));
        Village kanadukathan= save(village("Kanadukathan",   "Sivaganga",   "630103", 10.0500, 78.8000));
        Village thiruppuvanam=save(village("Thiruppuvanam",  "Sivaganga",   "630211",  9.8976, 78.7148));
        Village kalayarkovil= save(village("Kalayarkovil",   "Sivaganga",   "630551",  9.7604, 78.7174));
        Village pudukkottai = save(village("Pudukkottai",    "Pudukkottai", "622001", 10.3797, 78.8206));
        Village karur       = save(village("Karur",          "Karur",       "639001", 10.9601, 78.0766));
        Village dindigul    = save(village("Dindigul",       "Dindigul",    "624001", 10.3624, 77.9695));
        villageRepository.saveAll(List.of(
                karaikudi, devakottai, kanadukathan, thiruppuvanam,
                kalayarkovil, pudukkottai, karur, dindigul));

        // ── Vendor Categories ─────────────────────────────────────────────────
        VendorCategory vcVeg     = vendorCategoryRepository.save(vendorCat("Vegetables",     "Fresh farm vegetables"));
        VendorCategory vcFruit   = vendorCategoryRepository.save(vendorCat("Fruits",         "Fresh seasonal fruits"));
        VendorCategory vcGrocery = vendorCategoryRepository.save(vendorCat("Grocery",        "Dry grocery and staples"));
        VendorCategory vcDairy   = vendorCategoryRepository.save(vendorCat("Milk & Dairy",   "Fresh milk, curd, ghee"));
        vendorCategoryRepository.saveAll(List.of(
                vendorCat("Flowers",         "Fresh flowers and garlands"),
                vendorCat("Home Essentials", "Household items"),
                vendorCat("Farm Products",   "Direct from farm produce"),
                vendorCat("Handicrafts",     "Local handmade products")));

        // ── Product Categories ────────────────────────────────────────────────
        Map<String, ProductCategory> categoriesByName = ensureCategories();
        ProductCategory pcDairy = categoriesByName.get("Dairy");

        // ── Users (BCrypt hash of "Demo@123") ─────────────────────────────────
        String hash = passwordEncoder.encode("Demo@123");

        User admin = userRepository.save(User.builder()
                .id(fixedId("000000000001"))
                .name("Admin User").email("admin@demo.com")
                .passwordHash(hash).phone("9000000001")
                .role(User.Role.ADMIN).isActive(true).emailVerified(true).build());

        User vendor1User = userRepository.save(User.builder()
                .id(fixedId("000000000002"))
                .name("Murugan Selvam").email("vendor@demo.com")
                .passwordHash(hash).phone("9000000002")
                .role(User.Role.VENDOR).isActive(true).emailVerified(true).build());

        User vendor2User = userRepository.save(User.builder()
                .id(fixedId("000000000003"))
                .name("Lakshmi Krishnan").email("vendor2@demo.com")
                .passwordHash(hash).phone("9000000003")
                .role(User.Role.VENDOR).isActive(true).emailVerified(true).build());

        User customer1 = userRepository.save(User.builder()
                .id(fixedId("000000000004"))
                .name("Kavitha Ramasamy").email("customer@demo.com")
                .passwordHash(hash).phone("9000000004")
                .role(User.Role.CUSTOMER).isActive(true).emailVerified(true).build());

        User customer2 = userRepository.save(User.builder()
                .id(fixedId("000000000005"))
                .name("Senthil Kumar").email("customer2@demo.com")
                .passwordHash(hash).phone("9000000005")
                .role(User.Role.CUSTOMER).isActive(true).emailVerified(true).build());

        User deliveryUser = userRepository.save(User.builder()
                .id(fixedId("000000000006"))
                .name("Rajan Muthukumar").email("delivery@demo.com")
                .passwordHash(hash).phone("9000000006")
                .role(User.Role.DELIVERY_PARTNER).isActive(true).emailVerified(true).build());

        // ── Vendor Profiles ───────────────────────────────────────────────────
        VendorProfile vendor1 = vendorProfileRepository.save(VendorProfile.builder()
                .id(fixedId("100000000001"))
                .userId(vendor1User.getId())
                .storeName("Murugan Fresh Vegetables")
                .description("Fresh vegetables directly from our farm. Daily harvest, best prices in Karaikudi.")
                .categoryId(vcVeg.getId())
                .villageName("Karaikudi").district("Sivaganga")
                .phone("9000000002")
                .openingTime("06:00").closingTime("20:00")
                .deliveryRadius(10)
                .isVerified(true).isActive(true)
                .totalRating(new BigDecimal("4.5")).reviewCount(28)
                .build());

        VendorProfile vendor2 = vendorProfileRepository.save(VendorProfile.builder()
                .id(fixedId("100000000002"))
                .userId(vendor2User.getId())
                .storeName("Lakshmi Dairy & Groceries")
                .description("Fresh milk, curd, and daily groceries. Quality guaranteed.")
                .categoryId(vcDairy.getId())
                .villageName("Devakottai").district("Sivaganga")
                .phone("9000000003")
                .openingTime("07:00").closingTime("21:00")
                .deliveryRadius(8)
                .isVerified(true).isActive(true)
                .totalRating(new BigDecimal("4.2")).reviewCount(15)
                .build());

        // ── Delivery Partner Profile ──────────────────────────────────────────
        deliveryPartnerProfileRepository.save(DeliveryPartnerProfile.builder()
                .userId(deliveryUser.getId())
                .vehicleType("Two Wheeler").vehicleNumber("TN59AB1234")
                .isAvailable(true)
                .totalDeliveries(42)
                .totalEarnings(new BigDecimal("1260.00"))
                .rating(new BigDecimal("4.7"))
                .build());

        // ── Catalog Products ──────────────────────────────────────────────────
        ensureCatalogProducts(categoriesByName);

        // ── Customer Addresses ────────────────────────────────────────────────
        addressRepository.save(Address.builder()
                .userId(customer1.getId())
                .label("Home").doorNo("12/A").street("Main Street")
                .villageName("Karaikudi").district("Sivaganga")
                .state("Tamil Nadu").pincode("630001")
                .isDefault(true).build());

        addressRepository.save(Address.builder()
                .userId(customer2.getId())
                .label("Home").doorNo("45").street("Gandhi Nagar")
                .villageName("Devakottai").district("Sivaganga")
                .state("Tamil Nadu").pincode("630303")
                .isDefault(true).build());

        log.info("✅ Seed data inserted successfully.");
        log.info("   Demo credentials (password: Demo@123):");
        log.info("   admin@demo.com | vendor@demo.com | vendor2@demo.com");
        log.info("   customer@demo.com | customer2@demo.com | delivery@demo.com");
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Village save(Village v) { return v; } // returned for grouping; saved via saveAll

    private Village village(String name, String district, String pincode,
                            double lat, double lon) {
        return Village.builder()
                .name(name).district(district).state("Tamil Nadu")
                .pincode(pincode)
                .latitude(BigDecimal.valueOf(lat))
                .longitude(BigDecimal.valueOf(lon))
                .isActive(true).build();
    }

    private VendorCategory vendorCat(String name, String desc) {
        return VendorCategory.builder().name(name).description(desc).isActive(true).build();
    }

    private ProductCategory prodCat(String name, String desc, int order) {
        return ProductCategory.builder()
                .name(name).description(desc)
                .displayOrder(order).isActive(true).build();
    }

    private Map<String, ProductCategory> ensureCategories() {
        List<ProductCategory> existing = productCategoryRepository.findAll();
        Map<String, ProductCategory> byName = new HashMap<>();

        for (ProductCategory cat : existing) {
            if ("Milk & Dairy".equalsIgnoreCase(cat.getName())) {
                cat.setName("Dairy");
                cat.setDescription("Fresh milk, curd and ghee");
                productCategoryRepository.save(cat);
            }
            byName.put(cat.getName().toLowerCase(), cat);
        }

        for (SeedCategory spec : CATEGORIES) {
            ProductCategory cat = byName.get(spec.name().toLowerCase());
            if (cat == null) {
                cat = productCategoryRepository.save(prodCat(spec.name(), spec.description(), spec.displayOrder()));
                byName.put(spec.name().toLowerCase(), cat);
            } else if (!Integer.valueOf(spec.displayOrder()).equals(cat.getDisplayOrder())) {
                cat.setDisplayOrder(spec.displayOrder());
                cat = productCategoryRepository.save(cat);
                byName.put(spec.name().toLowerCase(), cat);
            }
        }

        Map<String, ProductCategory> result = new HashMap<>();
        for (SeedCategory spec : CATEGORIES) {
            result.put(spec.name(), byName.get(spec.name().toLowerCase()));
        }
        return result;
    }

    private void ensureCatalogProducts(Map<String, ProductCategory> categoriesByName) {
        Map<String, Product> existingByName = new HashMap<>();
        for (Product p : productRepository.findAll()) {
            existingByName.put(p.getName().toLowerCase(), p);
        }

        List<Product> toSave = new ArrayList<>();
        for (SeedProduct spec : CATALOG) {
            ProductCategory cat = categoriesByName.get(spec.categoryName());
            if (cat == null) continue;

            Product existing = existingByName.get(spec.name().toLowerCase());
            if (existing == null) {
                toSave.add(Product.builder()
                        .vendorId(spec.vendorId())
                        .categoryId(cat.getId())
                        .name(spec.name())
                        .description(spec.description())
                        .unit(spec.unit())
                        .price(BigDecimal.valueOf(spec.price()))
                        .discountPrice(spec.discountPrice() != null ? BigDecimal.valueOf(spec.discountPrice()) : null)
                        .stockQuantity(spec.stock())
                        .minOrderQuantity(1)
                        .lowStockThreshold(5)
                        .displayOrder(spec.displayOrder())
                        .isActive(true)
                        .isAvailable(spec.stock() > 0)
                        .tags(new String[0])
                        .images(imageList(spec.imageUrl()))
                        .build());
            } else {
                boolean changed = false;
                if (existing.getImages() == null || existing.getImages().isEmpty()) {
                    existing.setImages(imageList(spec.imageUrl()));
                    changed = true;
                }
                if (!Integer.valueOf(spec.displayOrder()).equals(existing.getDisplayOrder())) {
                    existing.setDisplayOrder(spec.displayOrder());
                    changed = true;
                }
                if (existing.getDescription() == null || existing.getDescription().isBlank()) {
                    existing.setDescription(spec.description());
                    changed = true;
                }
                if (!cat.getId().equals(existing.getCategoryId())) {
                    existing.setCategoryId(cat.getId());
                    changed = true;
                }
                if (changed) {
                    toSave.add(existing);
                }
            }
        }

        if (!toSave.isEmpty()) {
            productRepository.saveAll(toSave);
            log.info("Synced {} catalog products across all categories.", toSave.size());
        }
    }

    private List<ProductImage> imageList(String imageUrl) {
        return List.of(ProductImage.builder()
                .id(UUID.randomUUID().toString())
                .imageUrl(imageUrl)
                .displayOrder(0)
                .build());
    }

    /** Generates a stable, deterministic MongoDB ObjectId-style string from a short suffix. */
    private String fixedId(String suffix) {
        return "000000000000" + suffix;
    }
}
