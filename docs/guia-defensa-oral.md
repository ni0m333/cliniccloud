# ClinicCloud - Guia de Defensa Oral

## 1. Presentacion en 2 minutos

ClinicCloud es un MVP de sistema de turnos medicos. El paciente ingresa desde una landing publica, accede al portal, selecciona una especialidad, elige un medico y reserva un horario libre. El sistema tambien contempla roles de medico y administrador, carga de PDFs y una arquitectura preparada para AWS y Azure.

Tecnologicamente usa React en el frontend, Node.js con Express en el backend, PostgreSQL como base relacional y Docker Compose para ejecutar todo localmente. La arquitectura separa responsabilidades para que cada componente pueda migrarse a servicios cloud administrados.

## 2. Preguntas Probables y Respuestas

### Por que usaste PostgreSQL?

Porque el dominio es relacional: pacientes, medicos, especialidades, disponibilidades, turnos y archivos tienen relaciones claras. PostgreSQL permite claves foraneas, restricciones de unicidad y transacciones, lo cual es importante para evitar duplicar turnos en el mismo horario.

### Por que los PDFs no se guardan en la base de datos?

Porque los PDFs son archivos binarios que crecen rapidamente. La base guarda metadatos y la clave de almacenamiento. En local el archivo se guarda con Multer, pero en cloud se migraria a Amazon S3 o Azure Blob Storage. Esto mejora escalabilidad, backups y costos.

### Que significa que la API sea stateless?

Significa que el backend no guarda sesion en memoria. El usuario se autentica con JWT y cada request lleva el token. Si hay tres replicas del backend, cualquiera puede validar el token y responder. Esto facilita escalado horizontal.

### Como escalaria el backend?

En AWS lo desplegaria en ECS Fargate detras de un Application Load Balancer. En Azure podria usar App Service o Container Apps. Al no guardar sesion local, puedo aumentar replicas sin cambiar la logica.

### Como protegerias los secretos?

En local uso variables de entorno. En AWS usaria Secrets Manager y en Azure Key Vault. Ahi guardaria `JWT_SECRET`, credenciales de PostgreSQL y claves de storage. La aplicacion los leeria en runtime.

### Como lograrias alta disponibilidad?

Separando componentes. El frontend estatico se sirve desde CDN. El backend corre con varias replicas. La base administrada se configura con backups y alta disponibilidad. Los PDFs se guardan en storage administrado. Las notificaciones se mandan mediante cola para no depender del email en tiempo real.

### Por que usaste Docker?

Docker permite empaquetar la aplicacion con sus dependencias y levantar frontend, backend y PostgreSQL de manera reproducible. Es una simulacion local de una arquitectura distribuida y facilita migrar el backend a un servicio de contenedores.

### Donde entra SQS o Service Bus?

Cuando el medico sube un PDF, el backend deberia guardar el archivo y publicar un mensaje en una cola. Un worker separado toma ese mensaje y envia el email. Asi la carga del PDF no falla si el servicio de email esta lento o caido.

### Que diferencia hay entre IaaS, PaaS y SaaS en tu proyecto?

Docker local se parece a IaaS porque administro contenedores y red. RDS, Azure Database for PostgreSQL, S3 y Blob Storage son PaaS porque la nube administra infraestructura. ClinicCloud como aplicacion consumida por usuarios finales se comporta como SaaS.

## 3. Guion de Exposicion

1. Presentar problema: gestion manual de turnos y resultados.
2. Mostrar solucion: ClinicCloud centraliza turnos, medicos, pacientes y PDFs.
3. Explicar arquitectura local con Docker.
4. Mostrar modelo de datos.
5. Explicar flujo de reserva.
6. Explicar seguridad con JWT y roles.
7. Explicar separacion de PDFs.
8. Presentar arquitectura AWS.
9. Presentar arquitectura Azure.
10. Comparar servicios equivalentes.
11. Cerrar con escalabilidad, costos y alta disponibilidad.

## 4. Frases de Defensa Tecnica

- "La API es stateless, por eso no necesita afinidad de sesion y puede escalar horizontalmente."
- "PostgreSQL se eligio por integridad referencial y consistencia en reservas de turnos."
- "Los PDFs se desacoplan de la base para evitar crecimiento innecesario y facilitar almacenamiento de objetos."
- "Docker Compose simula localmente la separacion que luego se implementa con servicios administrados."
- "Una cola desacopla el envio de emails del flujo principal de carga de resultados."
- "El frontend puede servirse como contenido estatico, lo que reduce costo y complejidad operativa."
- "En cloud, los secretos no deberian estar en archivos `.env`, sino en Secrets Manager o Key Vault."

## 5. Demo Recomendada

1. Abrir `http://localhost:5173`.
2. Mostrar landing publica.
3. Entrar a "Sacar Turno".
4. Crear o usar paciente.
5. Seleccionar Traumatologia.
6. Elegir Dr. Martin Alvarez.
7. Elegir fecha con disponibilidad.
8. Confirmar turno.
9. Mostrar que el turno queda listado.
10. Mostrar `docker compose ps` con los tres contenedores saludables.

## 6. Comandos Utiles para Mostrar

```powershell
cd "D:\FINAL COMPUTACION\labturn-cloud"
docker compose up --build
```

```powershell
docker compose ps
```

```powershell
.\scripts\seed-demo.ps1
```

```powershell
Invoke-RestMethod http://localhost:4000/api/health
```

## 7. Cierre

ClinicCloud no es solo una pantalla web: es un MVP preparado para explicar arquitectura cloud. Tiene separacion de capas, autenticacion stateless, base relacional, almacenamiento desacoplado, contenedores y equivalencias claras en AWS y Azure.
