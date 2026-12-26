# Manual order Done / Rejected

## UI (`src/pages/admin/ui.jsx`)
```js
export const STATUS = {
  pending: { km: "រង់ចាំបង់ប្រាក់", tone: "warn" },
  paid: { km: "បានបង់ប្រាក់", tone: "info" },
  processing: { km: "កំពុងបញ្ចូល", tone: "info" },
  delivered: { km: "ជោគជ័យ", tone: "ok" },
  done: { km: "ជោគជ័យ", tone: "ok" },
  failed: { km: "បរាជ័យ", tone: "bad" },
  rejected: { km: "បដិសេធ", tone: "bad" },
};
```

## OrdersAdmin
- **Done** button when paid/processing/failed+paid/needsManual
- **Rejected** button for the same (manual/non-API)
- Sets status delivered or rejected, needsManual false

## Server PATCH `/api/admin/orders/:id`
- `done` → `delivered`
- clears needsManual, sets deliveredAt / rejectedAt
- Telegram notify on delivered / rejected
