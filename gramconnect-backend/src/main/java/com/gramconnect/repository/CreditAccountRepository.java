package com.gramconnect.repository;

import com.gramconnect.entity.CreditAccount;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CreditAccountRepository extends MongoRepository<CreditAccount, String> {
    List<CreditAccount> findByVendorIdOrderByCustomerNameAsc(String vendorId);
    Optional<CreditAccount> findByVendorIdAndCustomerPhone(String vendorId, String customerPhone);
    List<CreditAccount> findByVendorIdAndIsActiveTrue(String vendorId);
}
