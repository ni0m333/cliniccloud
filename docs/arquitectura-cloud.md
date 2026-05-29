# ClinicCloud - Documentacion de Arquitectura Cloud

Materia: Computacion en la Nube  
Proyecto: ClinicCloud  
Stack: React + Vite + Tailwind CSS, Node.js + Express.js, PostgreSQL, Docker  
Fecha: 29/05/2026

## 1. Resumen Ejecutivo

ClinicCloud es un MVP academico de sistema integral de turnos medicos. Permite que un paciente ingrese al portal, seleccione una especialidad, elija un medico disponible y reserve un horario libre. Tambien contempla roles internos para medicos y administradores, carga de archivos PDF asociados al historial del paciente y una base preparada para migrar el almacenamiento local a servicios cloud como Amazon S3 o Azure Blob Storage.

El objetivo tecnico del proyecto es demostrar una arquitectura moderna, modular y escalable basada en servicios de nube. La solucion local se ejecuta con Docker Compose para simular un entorno distribuido con tres componentes principales: frontend, backend y base de datos.

## 2. Contexto y Problematica

Muchos centros medicos gestionan turnos, agendas y resultados clinicos mediante herramientas separadas: planillas, mensajes manuales, archivos en carpetas compartidas o sistemas no integrados. Esto genera problemas de disponibilidad, trazabilidad, duplicacion de datos y dificultad para escalar cuando crece la cantidad de pacientes.

ClinicCloud propone centralizar el flujo minimo de atencion:

- El paciente accede desde una landing publica.
- El paciente se registra o inicia sesion.
- Elige especialidad, medico y horario.
- El sistema registra el turno en una base relacional.
- El medico o administrador puede consultar turnos.
- El medico puede adjuntar archivos PDF al historial.
- El sistema queda preparado para notificar al paciente cuando un archivo este disponible.

## 3. Alcance del MVP

El MVP incluye:

- Landing publica inspirada visualmente en un centro medico.
- Registro y login con JWT.
- Roles: Paciente, Medico y Administrador.
- Gestion de especialidades.
- Gestion de medicos y disponibilidad horaria.
- Reserva de turnos por paciente.
- Consulta de agenda medica.
- Carga y descarga de PDFs.
- Dashboard administrativo basico.
- Docker Compose para ejecucion local.

Quedan fuera del MVP:

- Integracion real con pasarelas de pago.
- Historia clinica completa.
- Firma digital de resultados.
- Validacion de matricula profesional contra organismos externos.
- Envio real de emails en produccion.
- Despliegue cloud automatizado con Terraform o pipelines CI/CD.

## 4. Requisitos Funcionales

| Codigo | Requisito | Rol |
|---|---|---|
| RF01 | Registrarse e iniciar sesion | Paciente |
| RF02 | Consultar especialidades disponibles | Paciente |
| RF03 | Filtrar medicos por especialidad | Paciente |
| RF04 | Consultar horarios libres por medico y fecha | Paciente |
| RF05 | Reservar un turno | Paciente |
| RF06 | Consultar turnos propios | Paciente |
| RF07 | Ver agenda del dia | Medico |
| RF08 | Adjuntar PDF a un turno o historial | Medico |
| RF09 | Dar de alta medicos | Administrador |
| RF10 | Consultar metricas basicas | Administrador |

## 5. Requisitos No Funcionales

| Categoria | Requisito |
|---|---|
| Seguridad | Autenticacion con JWT, passwords hasheados, roles en API, secretos por variables de entorno. |
| Escalabilidad | Backend stateless preparado para replicas horizontales. |
| Disponibilidad | Componentes separados para evitar acoplamiento entre frontend, API, base y archivos. |
| Mantenibilidad | Backend organizado en rutas, controladores, servicios y repositorios. |
| Portabilidad | Docker permite ejecutar el entorno en cualquier maquina compatible. |
| Observabilidad | Health checks en backend y base de datos. En cloud se agregan logs y metricas administradas. |
| Costos | Uso de servicios administrados y escalables, con separacion de almacenamiento estatico, base relacional y objetos. |
| Evolucion cloud | Interface de almacenamiento preparada para reemplazar disco local por S3 o Blob Storage. |

## 6. Arquitectura Local con Docker

La arquitectura local usa Docker Compose para orquestar tres servicios:

- `cliniccloud-frontend`: aplicacion React/Vite.
- `cliniccloud-backend`: API REST Node.js/Express.
- `cliniccloud-postgres`: base de datos PostgreSQL.

Los PDFs se guardan en un volumen Docker llamado `cliniccloud_backend_uploads`. La base de datos usa el volumen `cliniccloud_postgres_data`.

```mermaid
flowchart LR
    U["Usuario / Navegador"] --> F["cliniccloud-frontend<br/>React + Vite + Tailwind"]
    F -->|HTTP REST / JWT| B["cliniccloud-backend<br/>Node.js + Express"]
    B -->|SQL| DB[("cliniccloud-postgres<br/>PostgreSQL")]
    B -->|PDF local<br/>Multer| FS[("Volumen Docker<br/>cliniccloud_backend_uploads")]

    subgraph Docker["Docker Compose - red cliniccloud-network"]
        F
        B
        DB
        FS
    end
```

### Justificacion

Docker Compose permite defender el concepto de arquitectura distribuida sin depender de una cuenta cloud. Cada contenedor representa un componente que luego puede migrarse a un servicio administrado en AWS o Azure.

## 7. Diseno de Backend

El backend se separa por responsabilidades:

```txt
routes       Define endpoints HTTP.
controllers  Traduce request/response.
services     Contiene reglas de negocio.
repositories Accede a PostgreSQL.
storage      Abstrae almacenamiento de archivos.
middlewares  JWT, roles, errores y carga de archivos.
```

Esta separacion permite explicar que el codigo no esta atado a Express ni a PostgreSQL en todas sus capas. Por ejemplo, el servicio de archivos puede cambiar de almacenamiento local a S3 o Blob Storage sin reescribir controladores.

## 8. Diseno de Base de Datos

Tablas principales:

- `users`: usuarios del sistema con roles.
- `specialties`: especialidades medicas.
- `doctors`: perfil profesional asociado a un usuario medico.
- `doctor_availability`: disponibilidad semanal del medico.
- `appointments`: turnos reservados.
- `medical_files`: PDFs adjuntos al historial.

```mermaid
erDiagram
    users ||--o| doctors : "puede ser"
    specialties ||--o{ doctors : "agrupa"
    specialties ||--o{ appointments : "clasifica"
    doctors ||--o{ doctor_availability : "define"
    doctors ||--o{ appointments : "atiende"
    users ||--o{ appointments : "reserva como paciente"
    appointments ||--o{ medical_files : "tiene"
    users ||--o{ medical_files : "paciente"
    users ||--o{ medical_files : "subido por medico"

    users {
      uuid id PK
      varchar full_name
      varchar email
      varchar role
      varchar password_hash
    }

    specialties {
      uuid id PK
      varchar name
      varchar slug
    }

    doctors {
      uuid id PK
      uuid user_id FK
      uuid specialty_id FK
      varchar license_number
    }

    appointments {
      uuid id PK
      uuid patient_id FK
      uuid doctor_id FK
      uuid specialty_id FK
      date appointment_date
      time start_time
      time end_time
      varchar status
    }

    medical_files {
      uuid id PK
      uuid appointment_id FK
      uuid patient_id FK
      varchar storage_key
      varchar mime_type
    }
```

### Decision clave

Los archivos PDF no se guardan dentro de PostgreSQL. La base almacena metadatos y claves de ubicacion, mientras el binario vive en almacenamiento de objetos o disco local. Esto reduce el crecimiento de la base, simplifica backups y facilita migrar a almacenamiento cloud.

## 9. Autenticacion y Seguridad

ClinicCloud usa JSON Web Tokens. Cuando un usuario inicia sesion, la API emite un token firmado. El frontend lo envia en el header:

```txt
Authorization: Bearer <token>
```

El backend valida el token en cada request protegido. No se guarda sesion en memoria del servidor.

### Justificacion cloud

Una API stateless permite escalar horizontalmente. Si existen varias instancias del backend detras de un balanceador, cualquier instancia puede atender cualquier request porque la identidad viaja firmada en el JWT.

Medidas incluidas:

- Hash de passwords con bcrypt.
- Autorizacion por roles.
- Variables de entorno para secretos.
- Validacion de archivos PDF con Multer.
- Separacion entre datos relacionales y archivos.

Medidas propuestas para cloud:

- HTTPS obligatorio.
- Secretos en AWS Secrets Manager o Azure Key Vault.
- Base de datos en subred privada.
- Buckets/containers privados.
- URLs firmadas para descarga de PDFs.
- Logs centralizados.
- Backups automaticos.

## 10. Arquitectura Propuesta en AWS

### Servicios Seleccionados

| Componente | Servicio AWS | Motivo |
|---|---|---|
| Frontend React | Amazon S3 + Amazon CloudFront | Hosting estatico y distribucion global por CDN. |
| Backend Node/Express | Amazon ECS con AWS Fargate | Ejecuta contenedores sin administrar servidores. |
| Imagenes Docker | Amazon ECR | Registro privado para imagenes del backend. |
| Base PostgreSQL | Amazon RDS for PostgreSQL | Base relacional administrada. |
| PDFs | Amazon S3 | Almacenamiento de objetos escalable. |
| Secretos | AWS Secrets Manager | Gestion y rotacion de credenciales. |
| Logs y metricas | Amazon CloudWatch | Observabilidad centralizada. |
| Emails | Amazon SQS + Amazon SES | Cola para desacoplar notificaciones y servicio de email. |
| Red | Amazon VPC, subnets publicas/privadas, Security Groups | Aislamiento y control de trafico. |

### Diagrama AWS

```mermaid
flowchart TB
    U["Paciente / Medico / Admin"] --> CF["Amazon CloudFront"]
    CF --> S3FE["Amazon S3<br/>Build React"]
    U --> ALB["Application Load Balancer"]
    ALB --> ECS["Amazon ECS + AWS Fargate<br/>ClinicCloud API"]

    ECS --> RDS[("Amazon RDS for PostgreSQL")]
    ECS --> S3PDF["Amazon S3<br/>PDFs privados"]
    ECS --> SM["AWS Secrets Manager"]
    ECS --> CW["Amazon CloudWatch"]
    ECS --> SQS["Amazon SQS<br/>cola notificaciones"]
    SQS --> SES["Amazon SES<br/>email"]

    subgraph VPC["Amazon VPC"]
      ALB
      ECS
      RDS
    end
```

### Alta disponibilidad en AWS

- CloudFront distribuye contenido desde ubicaciones de borde.
- ECS Fargate puede ejecutar multiples tareas en distintas zonas de disponibilidad.
- RDS puede configurarse con Multi-AZ.
- S3 ofrece almacenamiento de objetos administrado y durable.
- El balanceador distribuye trafico entre tareas saludables.

### Seguridad en AWS

- CloudFront entrega el frontend por HTTPS.
- El backend se expone mediante Load Balancer, no directamente por IP de contenedor.
- RDS se ubica en subred privada.
- S3 para PDFs permanece privado.
- Secrets Manager almacena `JWT_SECRET`, credenciales de base y claves.
- IAM limita permisos: la tarea ECS solo puede leer los secretos y buckets necesarios.

### Optimizacion de costos en AWS

- S3 + CloudFront evita mantener servidores para el frontend.
- Fargate permite pagar por CPU/memoria asignada a contenedores.
- RDS puede iniciar con una instancia pequena y escalar segun uso.
- S3 Lifecycle puede mover PDFs antiguos a clases de almacenamiento mas economicas.
- SQS evita perder notificaciones y permite procesarlas con workers pequenos.

## 11. Arquitectura Propuesta en Azure

### Servicios Seleccionados

| Componente | Servicio Azure | Motivo |
|---|---|---|
| Frontend React | Azure Static Web Apps | Hosting estatico integrado con repositorios Git. |
| Backend Node/Express | Azure App Service o Azure Container Apps | Ejecucion administrada de API o contenedor. |
| Imagenes Docker | Azure Container Registry | Registro privado para imagenes. |
| Base PostgreSQL | Azure Database for PostgreSQL Flexible Server | PostgreSQL administrado y escalable. |
| PDFs | Azure Blob Storage | Almacenamiento de objetos para documentos. |
| Secretos | Azure Key Vault | Gestion segura de secretos y connection strings. |
| Logs y metricas | Azure Monitor + Application Insights | Observabilidad de aplicacion e infraestructura. |
| Emails | Azure Service Bus + Azure Communication Services | Cola para desacoplar notificaciones y servicio de comunicacion. |
| Red | Azure Virtual Network, subnets, Private Endpoints | Aislamiento de red y acceso privado. |

### Diagrama Azure

```mermaid
flowchart TB
    U["Paciente / Medico / Admin"] --> SWA["Azure Static Web Apps<br/>React"]
    U --> APP["Azure App Service / Container Apps<br/>ClinicCloud API"]

    APP --> PG[("Azure Database for PostgreSQL<br/>Flexible Server")]
    APP --> BLOB["Azure Blob Storage<br/>PDFs privados"]
    APP --> KV["Azure Key Vault"]
    APP --> MON["Azure Monitor<br/>Application Insights"]
    APP --> SB["Azure Service Bus<br/>cola notificaciones"]
    SB --> ACS["Azure Communication Services<br/>email"]

    subgraph VNET["Azure Virtual Network"]
      APP
      PG
    end
```

### Alta disponibilidad en Azure

- Static Web Apps distribuye contenido estatico sin administrar servidores.
- App Service o Container Apps pueden escalar instancias.
- Azure Database for PostgreSQL Flexible Server permite configuraciones administradas de disponibilidad y backups.
- Blob Storage permite almacenar archivos fuera del ciclo de vida del backend.
- Service Bus desacopla notificaciones para tolerar fallas temporales del servicio de email.

### Seguridad en Azure

- Frontend y API via HTTPS.
- Key Vault almacena secretos.
- PostgreSQL con reglas de red o Private Endpoint.
- Blob Storage privado, con SAS o descarga autorizada por API.
- Managed Identity para que la API acceda a Key Vault y Blob Storage sin claves hardcodeadas.
- Application Insights para trazabilidad.

### Optimizacion de costos en Azure

- Static Web Apps reduce costo operativo del frontend.
- App Service puede iniciar en un plan pequeno y escalar.
- Container Apps permite escalar por demanda en escenarios de contenedores.
- Blob Storage permite tiers para documentos antiguos.
- PostgreSQL Flexible Server permite ajustar compute y storage segun demanda.

## 12. Comparativa AWS vs Azure

| Necesidad | AWS | Azure | Comentario |
|---|---|---|---|
| Frontend estatico | S3 + CloudFront | Static Web Apps | Azure simplifica CI/CD; AWS da control fino de CDN. |
| Backend contenedor | ECS Fargate | Container Apps | Ambos permiten ejecutar contenedores sin administrar VMs. |
| Backend PaaS clasico | Elastic Beanstalk / App Runner | App Service | App Service es muy directo para Node.js. |
| PostgreSQL | RDS for PostgreSQL | Azure Database for PostgreSQL | Ambos son administrados y evitan operar PostgreSQL manual. |
| PDFs | S3 | Blob Storage | Equivalentes como almacenamiento de objetos. |
| Secretos | Secrets Manager | Key Vault | Ambos evitan secretos hardcodeados. |
| Observabilidad | CloudWatch | Azure Monitor + App Insights | Ambos centralizan logs y metricas. |
| Cola | SQS | Service Bus | SQS es simple; Service Bus ofrece patrones empresariales avanzados. |
| Email | SES | Communication Services Email | Ambos permiten email transaccional. |

## 13. Flujo de Reserva de Turno

```mermaid
sequenceDiagram
    actor P as Paciente
    participant FE as Frontend React
    participant API as API Express
    participant DB as PostgreSQL

    P->>FE: Selecciona especialidad
    FE->>API: GET /specialties
    API->>DB: Consulta especialidades activas
    DB-->>API: Lista especialidades
    API-->>FE: JSON

    P->>FE: Selecciona medico y fecha
    FE->>API: GET /doctors/:id/free-slots?date=YYYY-MM-DD
    API->>DB: Consulta disponibilidad y turnos existentes
    DB-->>API: Rangos y reservas
    API-->>FE: Horarios libres

    P->>FE: Confirma turno
    FE->>API: POST /appointments con JWT
    API->>DB: Inserta turno confirmado
    DB-->>API: Turno creado
    API-->>FE: Confirmacion
```

## 14. Flujo de Carga de PDF

```mermaid
sequenceDiagram
    actor M as Medico
    participant FE as Frontend / Cliente
    participant API as API Express
    participant ST as Storage Local / S3 / Blob
    participant DB as PostgreSQL
    participant Q as Cola de mensajes

    M->>FE: Adjunta PDF
    FE->>API: POST multipart/form-data
    API->>API: Valida rol y tipo de archivo
    API->>ST: Guarda archivo binario
    API->>DB: Guarda metadatos y storage_key
    API->>Q: Encola notificacion
    API-->>FE: Archivo registrado
```

## 15. Modelos de Servicio

| Parte | Modelo | Justificacion |
|---|---|---|
| Docker local | IaaS simulado | El estudiante opera contenedores, red y volumenes. |
| RDS / Azure Database for PostgreSQL | PaaS | La nube administra motor, backups, parches y disponibilidad. |
| ECS Fargate / Container Apps | PaaS / CaaS administrado | Se despliega contenedor sin administrar servidores. |
| S3 / Blob Storage | PaaS | Servicio administrado de almacenamiento de objetos. |
| Static Web Apps / CloudFront + S3 | PaaS | Hosting administrado para contenido estatico. |
| ClinicCloud como producto | SaaS | Desde el punto de vista del usuario final, consume una aplicacion web. |

## 16. Decisiones Arquitectonicas Defendibles

### JWT stateless

Se eligio JWT para evitar sesiones en memoria del servidor. Esto permite escalar el backend con multiples instancias sin sticky sessions.

### PostgreSQL

Se usa PostgreSQL porque el dominio tiene relaciones claras: usuarios, medicos, especialidades, turnos y archivos. Una base relacional permite integridad referencial y consultas consistentes.

### Archivos fuera de la base

Los PDFs se guardan en almacenamiento separado. PostgreSQL guarda metadatos. En cloud esto se traduce naturalmente a S3 o Blob Storage.

### Capas del backend

Rutas, controladores, servicios y repositorios separan responsabilidades. Esto facilita pruebas, mantenimiento y explicacion del codigo.

### Docker Compose

Docker Compose permite replicar localmente la separacion de componentes cloud. No es la nube, pero simula red, servicios, health checks y volumenes.

### Cola para emails

El envio de email no debe bloquear la reserva o carga de PDF. Una cola como SQS o Service Bus permite procesar notificaciones de forma asincronica y tolerante a fallos.

## 17. Riesgos y Mitigaciones

| Riesgo | Impacto | Mitigacion |
|---|---|---|
| Caida del backend | Usuarios no pueden operar | Multiples replicas y health checks. |
| Caida de base de datos | No se registran turnos | Servicio administrado con backups y alta disponibilidad. |
| Perdida de PDFs | Perdida documental | S3/Blob con versionado, backups y politicas de retencion. |
| Credenciales expuestas | Compromiso de seguridad | Secrets Manager / Key Vault, rotacion y minimo privilegio. |
| Sobrecarga por muchos usuarios | Lentitud o errores | Escalado horizontal backend y CDN para frontend. |
| Emails fallidos | Paciente no recibe aviso | Cola de mensajes con reintentos y logs. |

## 18. Estrategia de Migracion a Cloud

1. Publicar repositorio en GitHub.
2. Construir imagen Docker del backend.
3. Subir imagen a ECR o Azure Container Registry.
4. Crear base PostgreSQL administrada.
5. Configurar variables y secretos.
6. Migrar PDFs de almacenamiento local a S3 o Blob Storage.
7. Desplegar backend.
8. Desplegar frontend estatico.
9. Configurar HTTPS, dominios y CORS.
10. Agregar monitoreo, alertas y backups.

## 19. Costos Esperados

Para un MVP academico, el costo se optimiza usando:

- Frontend estatico en CDN.
- Backend con pocas replicas iniciales.
- Base PostgreSQL pequena.
- Almacenamiento de objetos para PDFs.
- Logs con retencion limitada.
- Colas y emails solo bajo demanda.

El mayor costo probable en produccion seria la base de datos administrada, seguida del computo del backend si se mantiene siempre activo.

## 20. Conclusiones

ClinicCloud demuestra una arquitectura cloud-ready porque separa frontend, backend, base de datos y archivos. El backend stateless permite escalabilidad horizontal. PostgreSQL aporta consistencia para turnos y relaciones medicas. El almacenamiento de PDFs queda desacoplado para migrar a S3 o Blob Storage. La documentacion de AWS y Azure muestra que existe equivalencia clara entre servicios, por lo que el proyecto puede defenderse en ambas plataformas.

## 21. Fuentes Oficiales Consultadas

- AWS, despliegue de React SPA con Amazon S3 y CloudFront: https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/deploy-a-react-based-single-page-application-to-amazon-s3-and-cloudfront.html
- AWS, Amazon CloudFront: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html
- AWS, Amazon ECS/Fargate: https://docs.aws.amazon.com/AmazonECS/latest/userguide/what-is-fargate.html
- AWS, Amazon RDS for PostgreSQL: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_PostgreSQL.html
- AWS, Amazon S3: https://docs.aws.amazon.com/AmazonS3/latest/userguide/
- AWS, Secrets Manager: https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
- AWS, CloudWatch: https://docs.aws.amazon.com/cloudwatch/
- AWS, Amazon SQS: https://docs.aws.amazon.com/sqs/
- AWS, Amazon SES: https://docs.aws.amazon.com/ses/latest/dg/send-email.html
- Azure, Static Web Apps: https://learn.microsoft.com/en-us/azure/static-web-apps/overview
- Azure, App Service: https://learn.microsoft.com/en-us/azure/app-service/overview
- Azure, Azure Database for PostgreSQL Flexible Server: https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/quickstart-create-server
- Azure, Blob Storage: https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction
- Azure, Key Vault Secrets: https://learn.microsoft.com/en-us/azure/key-vault/secrets/
- Azure, Application Insights / Azure Monitor: https://learn.microsoft.com/en-us/azure/azure-monitor/app/app-insights-overview
- Azure, Service Bus queues: https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-azure-and-service-bus-queues-compared-contrasted
- Azure, Communication Services: https://learn.microsoft.com/en-us/azure/communication-services/overview
