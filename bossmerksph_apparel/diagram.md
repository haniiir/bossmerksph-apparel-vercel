```mermaid
graph LR
    %% Entities
    Customer[Customer / Web Visitor]
    Owner[Business Owner / Mr. De Salit]

    %% System Process
    System((BossmerksPH Platform))

    %% Data Flows
    Customer -->|1. Request Catalog & Customizer| System
    Customer -->|2. Submit Specs, Design Files & Contact Info| System
    System -->|3. View Catalog, Fabrics & Layouts| Customer

    System -->|4. Route Inquiries & Uploaded Files| Owner
    Owner -->|5. Manual Order Verification Log| System

    %% Offline Interaction
    Customer -->|6. Direct Communication| Owner
    Owner -->|7. Fulfillment via FB / Gmail| Customer

    %% Styling
    style System fill:#222,stroke:#fff,stroke-width:2px,color:#fff
    style Customer fill:#333,stroke:#fff,color:#fff
    style Owner fill:#333,stroke:#fff,color:#fff