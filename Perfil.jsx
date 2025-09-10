import React, { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function Perfil({ user }) {
  const [datos, setDatos] = useState({ imc: '-', glasgow: '-', fecha: null });
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (user) cargarDatos();
  }, [user]);

  async function cargarDatos() {
    try {
      setCargando(true);
      const ref = doc(db, 'users', user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setDatos(snap.data().calculadoras || { imc: '-', glasgow: '-', fecha: null });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  }

  async function guardarDatos() {
    try {
      setCargando(true);
      const imc = localStorage.getItem('imc-peso') && localStorage.getItem('imc-altura')
        ? (Number(localStorage.getItem('imc-peso')) / ((Number(localStorage.getItem('imc-altura'))/100) ** 2)).toFixed(1)
        : '-';
      const glasgow = (Number(localStorage.getItem('g-eye'))||0)
        + (Number(localStorage.getItem('g-verbal'))||0)
        + (Number(localStorage.getItem('g-motor'))||0);

      const ref = doc(db, 'users', user.uid);
      await setDoc(ref, { calculadoras: { imc, glasgow, fecha: new Date().toISOString() } }, { merge: true });
      setDatos({ imc, glasgow, fecha: new Date().toISOString() });
      alert('Datos guardados en la nube ✅');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-2">Perfil de usuario</h2>
      <p className="mb-2">Correo: {user.email}</p>

      <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow">
        <h3 className="font-semibold mb-2">Últimos datos de calculadoras</h3>
        {cargando && <p className="text-gray-500">Cargando...</p>}
        <ul className="mb-2">
          <li>IMC: {datos.imc}</li>
          <li>Glasgow: {datos.glasgow}</li>
          <li>Última actualización: {datos.fecha ? new Date(datos.fecha).toLocaleString() : '-'}</li>
        </ul>
        <button onClick={guardarDatos} className="px-4 py-2 bg-red-500 text-white rounded">
          Guardar desde este dispositivo
        </button>
      </div>
    </div>
  );
}
