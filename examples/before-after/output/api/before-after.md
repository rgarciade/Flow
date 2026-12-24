**`GET /orders/42`** · Before 200 · After 200

````diff
 {
   "id": 42,
   "customer": "Ada",
-  "drink": "Flat white",
-  "total": 3.2
+  "items": [
+    {
+      "drink": "Flat white",
+      "quantity": 1
+    }
+  ],
+  "total": {
+    "amount": 3.2,
+    "currency": "EUR"
+  }
 }
````

**`POST /orders with no items`** · Before 500 · After 422

````diff
 {
-  "error": "Internal error"
+  "error": "An order needs at least one item",
+  "field": "items"
 }
````

**`GET /orders/42/receipt`** · Before - · After 200

````json
{
  "order": 42,
  "paid": true
}
````

**`GET /health`** · Before 200 · After 200 · No change
