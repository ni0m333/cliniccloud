param(
  [string]$ApiBaseUrl = "http://localhost:4000/api"
)

$ErrorActionPreference = "Stop"

$adminEmail = "admin@cliniccloud.local"
$adminPassword = "Admin12345"
$doctorEmail = "medico.trauma@cliniccloud.local"
$doctorPassword = "Medico12345"

$adminPayload = @{
  fullName = "Administrador ClinicCloud"
  email = $adminEmail
  password = $adminPassword
  role = "ADMIN"
  adminRegistrationCode = "cliniccloud-admin-local"
} | ConvertTo-Json

try {
  Invoke-RestMethod -Uri "$ApiBaseUrl/auth/register" -Method Post -ContentType "application/json" -Body $adminPayload | Out-Null
} catch {
  Write-Host "Admin demo ya existe o no pudo registrarse. Continuando con login..."
}

$login = Invoke-RestMethod -Uri "$ApiBaseUrl/auth/login" -Method Post -ContentType "application/json" -Body (@{
  email = $adminEmail
  password = $adminPassword
} | ConvertTo-Json)

$headers = @{ Authorization = "Bearer $($login.accessToken)" }
$specialties = (Invoke-RestMethod -Uri "$ApiBaseUrl/specialties" -Method Get).specialties
$trauma = $specialties | Where-Object { $_.slug -eq "traumatologia" } | Select-Object -First 1

if (-not $trauma) {
  throw "No se encontró la especialidad Traumatologia. Revisá database/schema.sql."
}

$doctors = (Invoke-RestMethod -Uri "$ApiBaseUrl/doctors" -Method Get).doctors
$existingDoctor = $doctors | Where-Object { $_.email -eq $doctorEmail } | Select-Object -First 1

if (-not $existingDoctor) {
  $doctorPayload = @{
    fullName = "Dr. Martin Alvarez"
    email = $doctorEmail
    password = $doctorPassword
    specialtyId = $trauma.id
    licenseNumber = "MAT-CLINIC-001"
    bio = "Especialista en traumatologia y medicina deportiva."
    office = "Consultorio 2"
    consultationDurationMinutes = 30
    availability = @(
      @{ weekday = 1; startTime = "08:00"; endTime = "12:00" },
      @{ weekday = 2; startTime = "08:00"; endTime = "12:00" },
      @{ weekday = 3; startTime = "08:00"; endTime = "12:00" },
      @{ weekday = 4; startTime = "08:00"; endTime = "12:00" },
      @{ weekday = 5; startTime = "08:00"; endTime = "12:00" }
    )
  } | ConvertTo-Json -Depth 5

  Invoke-RestMethod -Uri "$ApiBaseUrl/doctors" -Method Post -Headers $headers -ContentType "application/json" -Body $doctorPayload | Out-Null
}

Write-Host "Seed demo listo."
Write-Host "Admin:  $adminEmail / $adminPassword"
Write-Host "Medico: $doctorEmail / $doctorPassword"

# Cloud Note:
# Este seed usa la API pública y protegida, no inserta datos directo en PostgreSQL.
# Eso valida el mismo contrato que usaría un pipeline de inicialización en AWS/Azure.