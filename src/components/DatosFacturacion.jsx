import React, { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { guardarDatosFacturacion, obtenerDatosFacturacion, validarRuc } from '../services/api';

// Datos para FACTURA (opcionales). Sin RUC el comprobante es boleta con el DNI.
// idUsuario = null: la cuenta de la sesión. Con un id: edición del administrador.
// No usa <form> para poder ir dentro de otros formularios.
export default function DatosFacturacion({ idUsuario = null }) {
  const [ruc, setRuc] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [direccionFiscal, setDireccionFiscal] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    let activo = true;
    obtenerDatosFacturacion(idUsuario)
      .then((datos) => {
        if (!activo) return;
        setRuc(datos.ruc || '');
        setRazonSocial(datos.razonSocial || '');
        setDireccionFiscal(datos.direccionFiscal || '');
      })
      .catch((e) => activo && setError(e.message || 'No se pudieron cargar los datos de facturación.'))
      .finally(() => activo && setCargando(false));
    return () => { activo = false; };
  }, [idUsuario]);

  const guardar = async (quitar = false) => {
    setError('');
    setMensaje('');
    const datos = quitar ? { ruc: '', razonSocial: '', direccionFiscal: '' } : { ruc, razonSocial, direccionFiscal };
    if (!quitar) {
      if (!validarRuc(ruc.trim())) return setError('El RUC no es válido: debe tener 11 dígitos y empezar en 10, 15, 16, 17 o 20.');
      if (razonSocial.trim().length < 3) return setError('Ingresa la razón social o el nombre de la empresa.');
    }
    setGuardando(true);
    try {
      const r = await guardarDatosFacturacion(datos, idUsuario);
      setRuc(r.ruc || '');
      setRazonSocial(r.razonSocial || '');
      setDireccionFiscal(r.direccionFiscal || '');
      setMensaje(quitar ? 'Datos de factura quitados: los comprobantes saldrán como boleta.' : 'Datos de factura guardados.');
    } catch (e) {
      setError(e.message || 'No se pudieron guardar los datos de facturación.');
    } finally {
      setGuardando(false);
    }
  };

  const campo = 'w-full text-sm text-slate-900 px-3 py-2.5 border border-slate-300 rounded-lg outline-none focus:border-teal-500 disabled:bg-slate-50 disabled:text-slate-500';
  const deshabilitado = cargando || guardando;

  return (
    <section
      aria-label="Datos para factura"
      className="border border-slate-200 rounded-xl p-4 space-y-3"
      // Enter aquí no debe enviar el formulario que la contiene.
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); }}
    >
      <div className="flex items-center gap-2">
        <Building2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
        <h3 className="text-sm font-bold text-slate-800">Datos para factura (opcional)</h3>
      </div>
      <p className="text-xs text-slate-500">
        Llénalo solo si el pago se hará con RUC (negocio o empresa). Sin RUC, el comprobante es boleta con el DNI.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block text-xs font-semibold text-slate-700">
          RUC
          <input
            type="text" inputMode="numeric" maxLength={11} placeholder="11 dígitos"
            value={ruc} disabled={deshabilitado}
            onChange={(e) => setRuc(e.target.value.replace(/\D/g, '').slice(0, 11))}
            className={`${campo} mt-1.5`}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Razón social
          <input
            type="text" maxLength={150} placeholder="Nombre de la empresa"
            value={razonSocial} disabled={deshabilitado}
            onChange={(e) => setRazonSocial(e.target.value)}
            className={`${campo} mt-1.5`}
          />
        </label>
      </div>
      <label className="block text-xs font-semibold text-slate-700">
        Dirección fiscal (opcional)
        <input
          type="text" maxLength={200} placeholder="Av. ..."
          value={direccionFiscal} disabled={deshabilitado}
          onChange={(e) => setDireccionFiscal(e.target.value)}
          className={`${campo} mt-1.5`}
        />
      </label>
      {error && <p role="alert" className="text-xs font-semibold text-rose-600">{error}</p>}
      {mensaje && <p role="status" className="text-xs font-semibold text-emerald-700">{mensaje}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button" onClick={() => guardar(false)} disabled={deshabilitado}
          className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg disabled:opacity-50"
        >
          {guardando ? 'Guardando...' : 'Guardar datos de factura'}
        </button>
        {(ruc || razonSocial) && (
          <button
            type="button" onClick={() => guardar(true)} disabled={deshabilitado}
            className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg disabled:opacity-50"
          >
            Quitar
          </button>
        )}
      </div>
    </section>
  );
}
