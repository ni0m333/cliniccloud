import {
  Activity,
  ArrowRight,
  Bone,
  CalendarDays,
  Clock,
  Dumbbell,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserRoundCheck
} from 'lucide-react';

const heroImageUrl =
  'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1800&q=80';

const specialties = [
  {
    name: 'Traumatología',
    description: 'Diagnóstico y seguimiento de lesiones óseas, articulares y musculares.',
    Icon: Bone
  },
  {
    name: 'Kinesiología',
    description: 'Tratamientos personalizados para recuperar movilidad y aliviar el dolor.',
    Icon: Activity
  },
  {
    name: 'Rehabilitación',
    description: 'Planes integrales para acompañar la recuperación funcional del paciente.',
    Icon: HeartPulse
  },
  {
    name: 'Deportología',
    description: 'Atención orientada al rendimiento, prevención y recuperación deportiva.',
    Icon: Dumbbell
  }
];

const highlights = [
  { value: '08-20 hs', label: 'Atención Lun-Vie', Icon: Clock },
  { value: '4', label: 'Especialidades base', Icon: Stethoscope },
  { value: 'Cloud', label: 'Arquitectura escalable', Icon: ShieldCheck }
];

export const LandingPage = ({ onPortalOpen }) => {
  const goToSpecialties = () => {
    const target = document.getElementById('especialidades');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="min-h-screen bg-clinic-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-clinic-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex items-center gap-3" aria-label="ClinicCloud inicio">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-600 text-white shadow-sm">
              <Stethoscope className="h-6 w-6" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-black tracking-normal text-brand-800">ClinicCloud</span>
              <span className="block text-xs font-semibold uppercase tracking-normal text-slate-500">
                Centro médico integral
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
            <a className="transition hover:text-brand-700" href="#especialidades">
              Especialidades
            </a>
            <a className="transition hover:text-brand-700" href="#horarios">
              Horarios
            </a>
            <a className="transition hover:text-brand-700" href="#contacto">
              Contacto
            </a>
          </nav>

          <button type="button" onClick={onPortalOpen} className="btn-primary min-h-11 px-4 sm:px-5">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            Portal
          </button>
        </div>
      </header>

      <section
        id="inicio"
        className="relative overflow-hidden bg-slate-950"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(3, 79, 132, 0.92), rgba(8, 145, 178, 0.72), rgba(15, 23, 42, 0.2)), url(${heroImageUrl})`,
          backgroundPosition: 'center',
          backgroundSize: 'cover'
        }}
      >
        <div className="mx-auto grid min-h-[calc(100svh-96px)] max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="max-w-3xl text-white">
            <p className="mb-4 inline-flex items-center gap-2 rounded-md bg-white/15 px-3 py-2 text-sm font-bold backdrop-blur">
              <UserRoundCheck className="h-5 w-5" aria-hidden="true" />
              El paciente como prioridad
            </p>
            <h1 className="max-w-2xl text-5xl font-black tracking-normal sm:text-6xl lg:text-7xl">
              ClinicCloud
            </h1>
            <p className="mt-6 max-w-2xl text-lg font-medium leading-8 text-clinic-50 sm:text-xl">
              Turnos médicos, agenda profesional e historial digital en una experiencia simple para pacientes,
              médicos y administración.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onPortalOpen}
                className="inline-flex min-h-16 items-center justify-center gap-3 rounded-md bg-white px-8 py-4 text-lg font-black text-brand-800 shadow-lg transition hover:bg-clinic-50 focus:outline-none focus:ring-4 focus:ring-white/40"
              >
                Sacar Turno
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goToSpecialties}
                className="inline-flex min-h-16 items-center justify-center gap-3 rounded-md border border-white/60 bg-white/10 px-8 py-4 text-lg font-bold text-white backdrop-blur transition hover:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                Ver especialidades
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {highlights.map(({ value, label, Icon }) => (
              <div key={label} className="rounded-lg border border-white/25 bg-white/90 p-4 shadow-panel backdrop-blur">
                <Icon className="h-7 w-7 text-brand-700" aria-hidden="true" />
                <p className="mt-5 text-2xl font-black text-slate-950">{value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-600">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="especialidades" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-normal text-brand-700">Especialidades</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-black tracking-normal text-slate-950 sm:text-4xl">
                Atención integral para recuperación, movimiento y deporte
              </h2>
            </div>
            <p className="max-w-xl text-base leading-7 text-slate-600">
              El paciente elige una especialidad, selecciona un médico disponible y reserva un horario libre desde el portal.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {specialties.map(({ name, description, Icon }) => (
              <article key={name} className="rounded-lg border border-clinic-100 bg-clinic-50 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-panel">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-white text-brand-700 shadow-sm">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="mt-6 text-xl font-black text-slate-950">{name}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                <button
                  type="button"
                  onClick={onPortalOpen}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-black text-brand-700 transition hover:text-brand-900"
                >
                  Buscar turnos
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="horarios" className="border-y border-clinic-100 bg-clinic-100/70 py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="flex items-start gap-4">
            <Clock className="mt-1 h-7 w-7 text-brand-700" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-black text-slate-950">Horarios</h3>
              <p className="mt-1 text-sm font-semibold text-slate-600">Lun-Vie 08:00 a 20:00 hs</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <MapPin className="mt-1 h-7 w-7 text-brand-700" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-black text-slate-950">Ubicación</h3>
              <p className="mt-1 text-sm font-semibold text-slate-600">San Martín, Mendoza</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Phone className="mt-1 h-7 w-7 text-brand-700" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-black text-slate-950">Turnos</h3>
              <p className="mt-1 text-sm font-semibold text-slate-600">+54 263 400-0000</p>
            </div>
          </div>
        </div>
      </section>

      <footer id="contacto" className="bg-slate-950 py-10 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-[1.3fr_0.7fr_0.7fr] lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-600">
                <Stethoscope className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="text-xl font-black">ClinicCloud</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-6 text-clinic-100">
              MVP académico para turnos médicos, agenda profesional y archivos clínicos PDF preparado para nube.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-normal text-clinic-200">Contacto</h3>
            <p className="mt-4 flex items-center gap-2 text-sm text-clinic-100">
              <Phone className="h-4 w-4" aria-hidden="true" />
              +54 263 400-0000
            </p>
            <p className="mt-3 flex items-center gap-2 text-sm text-clinic-100">
              <Mail className="h-4 w-4" aria-hidden="true" />
              contacto@cliniccloud.local
            </p>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-normal text-clinic-200">Atención</h3>
            <p className="mt-4 text-sm text-clinic-100">Lunes a Viernes</p>
            <p className="mt-1 text-sm font-bold text-white">08:00 hs - 20:00 hs</p>
            <p className="mt-3 text-sm text-clinic-100">San Martín, Mendoza</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

// Cloud Note:
// La landing queda desacoplada del backend: puede servirse como contenido estático
// en Amazon S3 + CloudFront o Azure Static Web Apps, mientras la API escala por separado.
