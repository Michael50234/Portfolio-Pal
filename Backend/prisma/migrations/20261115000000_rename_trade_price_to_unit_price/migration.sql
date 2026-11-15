-- Rename (not drop/add) so existing trade data is preserved
ALTER TABLE "Trade" RENAME COLUMN "price" TO "unitPrice";
