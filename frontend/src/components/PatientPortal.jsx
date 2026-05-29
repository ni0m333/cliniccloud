import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  Search,
  Stethoscope,
  UserPlus
} from 'lucide-react';
import { clinicCloudApi } from '../api/clinicCloudApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, formatTime } from '../utils/formatters.js';

const toInputDate = (date = new Date()) => {
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 10);
};

const statusLabels = {
  CONFIRMED: 'Confirmado',
  CANCELLED: 'Cancelado',
  COMPLETED: 'Finalizado',
  NO_SHOW: 'Ausente',
  PENDING: 'Pendiente'
};

const statusStyles = {
  CONFIRMED: 'border-blue-200 bg-blue-50 text-blue-700',
  CANCELLED: 'border-slate-200 bg-slate-50 text-slate-600',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  NO_SHOW: 'border-amber-200 bg-amber-50 text-amber-700',
  PENDING: 'border-amber-200 bg-amber-50 text-amber-700'
};

const LoadingInline = ({ label }) => (
  <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
    {label}
  </span>
);

const StatusPill = ({ status }) => (
  <span
    className={`inline-flex min-w-24 items-center justify-center rounded-md border px-2.5 py-1 text-xs font-black ${
      statusStyles[status] || 'border-slate-200 bg-slate-50 text-slate-600'
    }`}
  >
    {statusLabels[status] || status}
  </span>
);

const PortalAuthCard = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    fullName: '',
    documentNumber: '',
    phone: '',
    email: '',
    password: ''
  });
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  const isRegister = mode === 'register';

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: 'loading', message: 'Validando credenciales...' });

    try {
      if (isRegister) {
        await register({ ...form, role: 'PATIENT' });
        setStatus({ type: 'success', message: 'Cuenta creada correctamente.' });
        return;
      }

      await login({ email: form.email, password: form.password });
      setStatus({ type: 'success', message: 'Sesión iniciada correctamente.' });
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    }
  };

  return (
    <section className="grid min-h-screen bg-clinic-50 lg:grid-cols-[1fr_0.95fr]">
      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-md bg-brand-50 px-3 py-2 text-sm font-black text-brand-800">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
            Portal del paciente
          </p>
          <h1 className="mt-5 text-4xl font-black tracking-normal text-slate-950 sm:text-5xl">
            Sacá tu turno médico en ClinicCloud
          </h1>
          <p className="mt-5 text-base leading-7 text-slate-600">
            Ingresá con tu cuenta de paciente para elegir especialidad, médico y horario disponible.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-white px-4 py-12 sm:px-8 lg:px-14">
        <form onSubmit={handleSubmit} className="panel w-full max-w-md p-6 sm:p-8">
          <div className="flex rounded-lg bg-clinic-100 p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md text-sm font-black transition ${
                !isRegister ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-brand-800'
              }`}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Ingresar
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md text-sm font-black transition ${
                isRegister ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-brand-800'
              }`}
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Crear cuenta
            </button>
          </div>

          {isRegister && (
            <div className="mt-6 space-y-4">
              <div>
                <label className="label" htmlFor="fullName">
                  Nombre completo
                </label>
                <input id="fullName" name="fullName" className="field mt-2" value={form.fullName} onChange={updateField} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="documentNumber">
                    Documento
                  </label>
                  <input id="documentNumber" name="documentNumber" className="field mt-2" value={form.documentNumber} onChange={updateField} />
                </div>
                <div>
                  <label className="label" htmlFor="phone">
                    Teléfono
                  </label>
                  <input id="phone" name="phone" className="field mt-2" value={form.phone} onChange={updateField} />
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input id="email" name="email" type="email" className="field mt-2" value={form.email} onChange={updateField} required />
            </div>
            <div>
              <label className="label" htmlFor="password">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                minLength={8}
                className="field mt-2"
                value={form.password}
                onChange={updateField}
                required
              />
            </div>
          </div>

          {status.type !== 'idle' && (
            <div
              className={`mt-5 flex items-start gap-2 rounded-md border px-3 py-3 text-sm font-semibold ${
                status.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-blue-200 bg-blue-50 text-blue-700'
              }`}
            >
              {status.type === 'loading' ? (
                <Loader2 className="mt-0.5 h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4" aria-hidden="true" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <button type="submit" className="btn-primary mt-6 min-h-12 w-full text-base" disabled={status.type === 'loading'}>
            {isRegister ? <UserPlus className="h-5 w-5" aria-hidden="true" /> : <LogIn className="h-5 w-5" aria-hidden="true" />}
            {isRegister ? 'Crear cuenta paciente' : 'Ingresar al portal'}
          </button>
        </form>
      </div>
    </section>
  );
};

const EmptyState = ({ title, description }) => (
  <div className="rounded-lg border border-dashed border-clinic-200 bg-clinic-50 px-4 py-6 text-center">
    <p className="text-sm font-black text-slate-700">{title}</p>
    <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
  </div>
);

export const PatientPortal = ({ onBackHome }) => {
  const { user, isBootstrapping, logout } = useAuth();
  const [specialties, setSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState(toInputDate());
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [patientNotes, setPatientNotes] = useState('');
  const [loading, setLoading] = useState({ specialties: true, doctors: false, slots: false, appointments: false, submit: false });
  const [message, setMessage] = useState({ type: 'idle', text: '' });
  const [slotsRefreshKey, setSlotsRefreshKey] = useState(0);

  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => doctor.id === selectedDoctorId) || null,
    [doctors, selectedDoctorId]
  );

  useEffect(() => {
    let active = true;

    clinicCloudApi.specialties
      .list()
      .then(({ specialties: result }) => {
        if (active) setSpecialties(result);
      })
      .catch((error) => {
        if (active) setMessage({ type: 'error', text: error.message });
      })
      .finally(() => {
        if (active) setLoading((current) => ({ ...current, specialties: false }));
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedSpecialtyId) {
      setDoctors([]);
      setSelectedDoctorId('');
      return;
    }

    let active = true;
    setLoading((current) => ({ ...current, doctors: true }));
    setSelectedDoctorId('');
    setSelectedSlot('');
    setSlots([]);

    clinicCloudApi.doctors
      .list({ specialtyId: selectedSpecialtyId })
      .then(({ doctors: result }) => {
        if (active) setDoctors(result);
      })
      .catch((error) => {
        if (active) setMessage({ type: 'error', text: error.message });
      })
      .finally(() => {
        if (active) setLoading((current) => ({ ...current, doctors: false }));
      });

    return () => {
      active = false;
    };
  }, [selectedSpecialtyId]);

  useEffect(() => {
    if (!selectedDoctorId || !selectedDate) {
      setSlots([]);
      setSelectedSlot('');
      return;
    }

    let active = true;
    setLoading((current) => ({ ...current, slots: true }));
    setSelectedSlot('');

    clinicCloudApi.doctors
      .freeSlots(selectedDoctorId, selectedDate)
      .then(({ slots: result }) => {
        if (active) setSlots(result);
      })
      .catch((error) => {
        if (active) {
          setSlots([]);
          setMessage({ type: 'error', text: error.message });
        }
      })
      .finally(() => {
        if (active) setLoading((current) => ({ ...current, slots: false }));
      });

    return () => {
      active = false;
    };
  }, [selectedDoctorId, selectedDate, slotsRefreshKey]);

  const refreshAppointments = async () => {
    setLoading((current) => ({ ...current, appointments: true }));

    try {
      const { appointments: result } = await clinicCloudApi.appointments.my();
      setAppointments(result);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading((current) => ({ ...current, appointments: false }));
    }
  };

  useEffect(() => {
    if (user?.role === 'PATIENT') {
      refreshAppointments();
    }
  }, [user?.id, user?.role]);

  const handleReserve = async (event) => {
    event.preventDefault();

    if (!selectedSpecialtyId || !selectedDoctorId || !selectedDate || !selectedSlot) {
      setMessage({ type: 'error', text: 'Completá especialidad, médico, fecha y horario.' });
      return;
    }

    setLoading((current) => ({ ...current, submit: true }));
    setMessage({ type: 'idle', text: '' });

    try {
      await clinicCloudApi.appointments.create({
        specialtyId: selectedSpecialtyId,
        doctorId: selectedDoctorId,
        appointmentDate: selectedDate,
        startTime: selectedSlot,
        reason,
        patientNotes
      });

      setMessage({ type: 'success', text: 'Turno reservado correctamente.' });
      setReason('');
      setPatientNotes('');
      setSelectedSlot('');
      setSlotsRefreshKey((current) => current + 1);
      await refreshAppointments();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading((current) => ({ ...current, submit: false }));
    }
  };

  if (isBootstrapping) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-clinic-50 px-4">
        <div className="panel px-6 py-5">
          <LoadingInline label="Cargando portal..." />
        </div>
      </main>
    );
  }

  if (!user) {
    return <PortalAuthCard />;
  }

  if (user.role !== 'PATIENT') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-clinic-50 px-4">
        <section className="panel max-w-lg p-8 text-center">
          <Stethoscope className="mx-auto h-12 w-12 text-brand-700" aria-hidden="true" />
          <h1 className="mt-5 text-2xl font-black text-slate-950">Portal de pacientes</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Entraste con un rol interno. Usá una cuenta de paciente para sacar turnos.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button type="button" onClick={logout} className="btn-primary min-h-11">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Cambiar cuenta
            </button>
            <button type="button" onClick={onBackHome} className="btn-secondary min-h-11">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Volver
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-clinic-50 text-slate-900">
      <header className="border-b border-clinic-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-600 text-white">
              <CalendarCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-black uppercase tracking-normal text-brand-700">Portal del paciente</p>
              <h1 className="text-2xl font-black tracking-normal text-slate-950">Reservar turno</h1>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded-md bg-clinic-50 px-3 py-2 text-sm font-semibold text-slate-600">
              {user.fullName}
            </div>
            <button type="button" onClick={onBackHome} className="btn-secondary min-h-11">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Inicio
            </button>
            <button type="button" onClick={logout} className="btn-secondary min-h-11">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-normal text-brand-700">Nuevo turno</p>
              <h2 className="mt-2 text-2xl font-black text-slate-950">Elegí atención disponible</h2>
            </div>
            <Search className="h-7 w-7 text-brand-700" aria-hidden="true" />
          </div>

          <form onSubmit={handleReserve} className="mt-6 space-y-5">
            <div>
              <label className="label" htmlFor="specialty">
                Especialidad
              </label>
              <select
                id="specialty"
                className="field mt-2"
                value={selectedSpecialtyId}
                onChange={(event) => setSelectedSpecialtyId(event.target.value)}
                disabled={loading.specialties}
                required
              >
                <option value="">Seleccionar especialidad</option>
                {specialties.map((specialty) => (
                  <option key={specialty.id} value={specialty.id}>
                    {specialty.name}
                  </option>
                ))}
              </select>
              {loading.specialties && <div className="mt-2"><LoadingInline label="Cargando especialidades" /></div>}
            </div>

            <div>
              <label className="label" htmlFor="doctor">
                Médico
              </label>
              <select
                id="doctor"
                className="field mt-2"
                value={selectedDoctorId}
                onChange={(event) => setSelectedDoctorId(event.target.value)}
                disabled={!selectedSpecialtyId || loading.doctors}
                required
              >
                <option value="">Seleccionar médico</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.fullName} {doctor.office ? `- ${doctor.office}` : ''}
                  </option>
                ))}
              </select>
              {loading.doctors && <div className="mt-2"><LoadingInline label="Buscando médicos" /></div>}
              {!loading.doctors && selectedSpecialtyId && doctors.length === 0 && (
                <p className="mt-2 text-sm font-semibold text-slate-500">No hay médicos activos para esta especialidad.</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-[0.85fr_1.15fr]">
              <div>
                <label className="label" htmlFor="appointmentDate">
                  Fecha
                </label>
                <input
                  id="appointmentDate"
                  type="date"
                  min={toInputDate()}
                  className="field mt-2"
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="reason">
                  Motivo
                </label>
                <input
                  id="reason"
                  className="field mt-2"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Dolor, control, rehabilitación..."
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="label">Horarios libres</label>
                {loading.slots && <LoadingInline label="Actualizando" />}
              </div>
              <div className="grid min-h-24 grid-cols-2 gap-2 rounded-lg border border-clinic-100 bg-clinic-50 p-3 sm:grid-cols-3">
                {!selectedDoctorId && (
                  <p className="col-span-full self-center text-center text-sm font-semibold text-slate-500">
                    Seleccioná un médico para ver horarios.
                  </p>
                )}

                {selectedDoctorId && !loading.slots && slots.length === 0 && (
                  <p className="col-span-full self-center text-center text-sm font-semibold text-slate-500">
                    No hay horarios libres para la fecha elegida.
                  </p>
                )}

                {slots.map((slot) => (
                  <button
                    type="button"
                    key={slot.startTime}
                    onClick={() => setSelectedSlot(slot.startTime)}
                    className={`min-h-11 rounded-md border px-3 py-2 text-sm font-black transition ${
                      selectedSlot === slot.startTime
                        ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                        : 'border-clinic-200 bg-white text-brand-800 hover:border-brand-500'
                    }`}
                  >
                    {formatTime(slot.startTime)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="patientNotes">
                Nota para recepción
              </label>
              <textarea
                id="patientNotes"
                className="field mt-2 min-h-24 resize-y"
                value={patientNotes}
                onChange={(event) => setPatientNotes(event.target.value)}
                placeholder="Cobertura médica, síntomas o comentario adicional."
              />
            </div>

            {selectedDoctor && selectedSlot && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                <p className="font-black">Resumen</p>
                <p className="mt-1 font-semibold">
                  {selectedDoctor.fullName} - {formatDate(selectedDate)} a las {formatTime(selectedSlot)} hs
                </p>
              </div>
            )}

            {message.type !== 'idle' && (
              <div
                className={`flex items-start gap-2 rounded-md border px-3 py-3 text-sm font-semibold ${
                  message.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4" aria-hidden="true" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            <button type="submit" className="btn-primary min-h-12 w-full text-base" disabled={loading.submit}>
              {loading.submit ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <CalendarCheck className="h-5 w-5" aria-hidden="true" />}
              Confirmar turno
            </button>
          </form>
        </section>

        <aside className="space-y-6">
          <section className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase tracking-normal text-brand-700">Mis turnos</p>
                <h2 className="mt-2 text-2xl font-black text-slate-950">Próximas atenciones</h2>
              </div>
              <ClipboardList className="h-7 w-7 text-brand-700" aria-hidden="true" />
            </div>

            <div className="mt-5 space-y-3">
              {loading.appointments && <LoadingInline label="Cargando turnos" />}

              {!loading.appointments && appointments.length === 0 && (
                <EmptyState title="Todavía no tenés turnos" description="Cuando reserves uno, aparecerá en este panel." />
              )}

              {appointments.map((appointment) => (
                <article key={appointment.id} className="rounded-lg border border-clinic-100 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-slate-950">{appointment.specialtyName}</h3>
                      <p className="mt-1 text-sm font-semibold text-slate-600">{appointment.doctorName}</p>
                    </div>
                    <StatusPill status={appointment.status} />
                  </div>
                  <div className="mt-4 grid gap-3 text-sm font-semibold text-slate-600 sm:grid-cols-2">
                    <p className="flex items-center gap-2">
                      <CalendarClock className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      {formatDate(appointment.appointmentDate)}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                    </p>
                  </div>
                  {appointment.reason && <p className="mt-3 text-sm leading-6 text-slate-500">{appointment.reason}</p>}
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-clinic-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <Mail className="h-6 w-6 text-brand-700" aria-hidden="true" />
              <h2 className="text-lg font-black text-slate-950">Avisos digitales</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Cuando un médico adjunte un PDF al historial, el backend podrá disparar una notificación al paciente.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
};

// Cloud Note:
// La selección en cascada evita traer datos innecesarios: primero especialidades,
// luego médicos filtrados y recién después horarios libres calculados por la API.
// En AWS/Azure esto reduce transferencia, carga de base y costo operativo.
