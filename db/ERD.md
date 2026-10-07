```mermaid
erDiagram
  users ||--o{ events : creates
  events ||--o{ registrations : has
  participants ||--o{ registrations : makes
  users { uuid id PK
    string email UK
    string role }
  events { uuid id PK
    string title
    timestamptz event_date
    int max_participants
    string status
    uuid created_by FK }
  participants { uuid id PK
    string email UK
    string full_name }
  registrations { uuid id PK
    uuid event_id FK
    uuid participant_id FK
    string status }
```