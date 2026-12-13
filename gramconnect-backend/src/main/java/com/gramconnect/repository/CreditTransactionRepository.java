package com.gramconnect.repository;

import com.gramconnect.entity.CreditTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CreditTransactionRepository extends MongoRepository<CreditTransaction, String> {
    List<CreditTransaction> findByCreditAccountIdOrderByCreatedAtDesc(String creditAccountId);
}
