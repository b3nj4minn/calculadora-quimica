import React, { useState, useEffect } from 'react';
import {
  Beaker,
  Wind,
  Thermometer,
  ArrowRightLeft,
  Calculator,
  Info,
  FlaskConical,
  AlertCircle,
  Scale,
  BookOpen,
  X,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2
} from 'lucide-react';

// --- DATOS QUÍMICOS Y TABLA PERIÓDICA ---
const PERIODIC_TABLE = {
  H: 1.008, He: 4.003, Li: 6.94, Be: 9.012, B: 10.81, C: 12.011, N: 14.007,
  O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085,
  P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098, Ca: 40.078, Sc: 44.956,
  Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693,
  Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.87, I: 126.9, Ba: 137.33, Au: 196.97,
  Hg: 200.59, Pb: 207.2,
};

// --- UTILIDADES DE CONVERSIÓN ---
const R = 0.082057;

const UNITS = {
  P: ['atm', 'kPa', 'mmHg', 'torr', 'Pa'],
  V: ['m3', 'L', 'dL', 'mL', 'cm3', 'uL', 'mm3'],
  T: ['K', 'C', 'F'],
  n: ['mol'],
  d: ['kg/m3', 'g/mL', 'g/L'],
  M: ['kg/mol', 'g/mol'],
  m: ['kg', 'g', 'dg', 'mg', 'ug'],
};

const converters = {
  P: {
    toBase: (v, u) => {
      const val = parseFloat(v);
      if (isNaN(val)) return 0;
      switch (u) {
        case 'mmHg':
        case 'torr': return val / 760;
        case 'Pa': return val / 101325;
        case 'kPa': return val / 101.325;
        default: return val;
      }
    },
    fromBase: (val, u) => {
      switch (u) {
        case 'mmHg':
        case 'torr': return val * 760;
        case 'Pa': return val * 101325;
        case 'kPa': return val * 101.325;
        default: return val;
      }
    },
  },
  V: {
    toBase: (v, u) => {
      const val = parseFloat(v);
      if (isNaN(val)) return 0;
      switch (u) {
        case 'mL':
        case 'cm3': return val / 1000;
        case 'uL':
        case 'mm3': return val / 1000000;
        case 'dL': return val / 10;
        case 'm3': return val * 1000;
        default: return val;
      }
    },
    fromBase: (val, u) => {
      switch (u) {
        case 'mL':
        case 'cm3': return val * 1000;
        case 'uL':
        case 'mm3': return val * 1000000;
        case 'dL': return val * 10;
        case 'm3': return val / 1000;
        default: return val;
      }
    },
  },
  T: {
    toBase: (v, u) => {
      const val = parseFloat(v);
      if (isNaN(val)) return 0;
      switch (u) {
        case 'C': return val + 273.15;
        case 'F': return (val - 32) * (5 / 9) + 273.15;
        default: return val;
      }
    },
    fromBase: (val, u) => {
      switch (u) {
        case 'C': return val - 273.15;
        case 'F': return (val - 273.15) * (9 / 5) + 32;
        default: return val;
      }
    },
  },
  n: {
    toBase: (v) => parseFloat(v) || 0,
    fromBase: (val) => val,
  },
  d: {
    toBase: (v, u) => {
      const val = parseFloat(v);
      if (isNaN(val)) return 0;
      switch (u) {
        case 'g/mL': return val * 1000;
        case 'kg/m3': return val;
        default: return val;
      }
    },
    fromBase: (val, u) => {
      switch (u) {
        case 'g/mL': return val / 1000;
        case 'kg/m3': return val;
        default: return val;
      }
    },
  },
  M: {
    toBase: (v, u) => {
      const val = parseFloat(v);
      if (isNaN(val)) return 0;
      switch (u) {
        case 'kg/mol': return val * 1000;
        default: return val;
      }
    },
    fromBase: (val, u) => {
      switch (u) {
        case 'kg/mol': return val / 1000;
        default: return val;
      }
    },
  },
  m: {
    toBase: (v, u) => {
      const val = parseFloat(v);
      if (isNaN(val)) return 0;
      switch (u) {
        case 'kg': return val * 1000;
        case 'mg': return val / 1000;
        case 'dg': return val / 10;
        case 'ug': return val / 1000000;
        default: return val;
      }
    },
    fromBase: (val, u) => {
      switch (u) {
        case 'kg': return val / 1000;
        case 'mg': return val * 1000;
        case 'dg': return val * 10;
        case 'ug': return val * 1000000;
        default: return val;
      }
    },
  },
};

// --- COMPONENTE GLOBO DE APOYO CONCEPTUAL ---
const ConceptualHelpBox = ({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="mt-4 bg-sky-50 border border-sky-200 rounded-lg overflow-hidden shadow-sm">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between text-sky-800 hover:bg-sky-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-sky-600" />
          <span className="font-semibold text-sm">Apoyo Conceptual: {title}</span>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {isOpen && (
        <div className="px-4 py-3 text-sm text-sky-900 border-t border-sky-200 bg-white leading-relaxed">
          {content}
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE MANUAL DE USO MAGICO DETALLADO ---
const UserManualModal = ({ onClose }) => (
  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl border-4 border-blue-100 transform transition-all">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
      >
        <X className="w-6 h-6" />
      </button>
      
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-3 text-blue-600 shadow-inner">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">Guía Paso a Paso 🚀</h2>
        <p className="text-sm sm:text-base text-slate-500 mt-1 font-medium">Sigue estas instrucciones para resolver tus ejercicios de química.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[55vh] overflow-y-auto pr-2">
        <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">👨‍🔬</span>
            <strong className="text-blue-900 text-sm">Gas Ideal</strong>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1 font-medium ml-1">
            <li>Elige qué quieres descubrir.</li>
            <li>Escribe los números conocidos.</li>
            <li>El resultado se calcula solo.</li>
          </ol>
        </div>

        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🌬️</span>
            <strong className="text-emerald-900 text-sm">Leyes Empíricas</strong>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1 font-medium ml-1">
            <li>Selecciona una ley (Ej: Boyle).</li>
            <li>Elige la incógnita final.</li>
            <li>Llena los datos del Estado 1 y 2.</li>
          </ol>
        </div>

        <div className="bg-teal-50 p-4 rounded-2xl border border-teal-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🎈</span>
            <strong className="text-teal-900 text-sm">Ley de Dalton</strong>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1 font-medium ml-1">
            <li>Añade los gases de tu mezcla.</li>
            <li>Ingresa la presión de cada uno.</li>
            <li>Obtén la presión total del envase.</li>
          </ol>
        </div>

        <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">⚖️</span>
            <strong className="text-orange-900 text-sm">Moles y Masa</strong>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1 font-medium ml-1">
            <li>Escribe la Masa Molar.</li>
            <li>Elige calcular masa o moles.</li>
            <li>Escribe el valor y mira el resultado.</li>
          </ol>
        </div>

        <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">💧</span>
            <strong className="text-indigo-900 text-sm">Masa Molar</strong>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1 font-medium ml-1">
            <li>Escribe la fórmula química (Ej: H2O).</li>
            <li>El peso exacto aparecerá debajo.</li>
          </ol>
        </div>

        <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🔄</span>
            <strong className="text-purple-900 text-sm">Conversor</strong>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1 font-medium ml-1">
            <li>Elige la unidad a transformar.</li>
            <li>Ingresa el valor inicial.</li>
            <li>Copia tu resultado convertido.</li>
          </ol>
        </div>
      </div>
      
      <button 
        onClick={onClose}
        className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95 text-lg"
      >
        ¡Todo claro, vamos a calcular! ✨
      </button>
    </div>
  </div>
);

// --- COMPONENTES UI ---
const InputGroup = ({ label, symbol, value, unit, units, onValueChange, onUnitChange, disabled }) => (
  <div className={`flex flex-col space-y-1 ${disabled ? 'opacity-60' : ''}`}>
    <label className="text-sm font-medium text-slate-700">{label} ({symbol})</label>
    <div className="flex rounded-md shadow-sm">
      <input
        type="number"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        disabled={disabled}
        className="bg-white text-slate-900 flex-1 block w-full min-w-0 px-3 py-2 border border-slate-300 rounded-none rounded-l-md focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-slate-100 disabled:text-slate-500"
        placeholder="0.00"
      />
      <select
        value={unit}
        onChange={(e) => onUnitChange(e.target.value)}
        disabled={disabled}
        className="bg-slate-50 text-slate-900 inline-flex items-center px-3 py-2 text-sm border border-l-0 border-slate-300 rounded-r-md focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-500"
      >
        {units.map((u) => <option key={u} value={u}>{u}</option>)}
      </select>
    </div>
  </div>
);

// --- PESTAÑAS (TABS) ---

const IdealGasTab = () => {
  const [mode, setMode] = useState('standard');
  const [solveFor, setSolveFor] = useState('P');
  const [state, setState] = useState({
    P: { val: '', unit: 'atm' }, V: { val: '', unit: 'L' },
    n: { val: '', unit: 'mol' }, T: { val: '', unit: 'K' },
    d: { val: '', unit: 'g/L' }, M: { val: '', unit: 'g/mol' },
    resultUnit: 'atm',
  });
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let defaultUnit = 'atm';
    if (solveFor === 'V') defaultUnit = 'L';
    if (solveFor === 'n') defaultUnit = 'mol';
    if (solveFor === 'T') defaultUnit = 'K';
    if (solveFor === 'd') defaultUnit = 'g/L';
    if (solveFor === 'M') defaultUnit = 'g/mol';
    setState((prev) => ({ ...prev, resultUnit: defaultUnit }));
    setResult(null); setErrorMsg('');
  }, [solveFor]);

  useEffect(() => { calculate(); }, [state, solveFor, mode]);

  const calculate = () => {
    setErrorMsg(''); setResult(null);
    const requiredFields = (mode === 'standard' ? ['P', 'V', 'n', 'T'] : ['P', 'd', 'M', 'T']).filter((f) => f !== solveFor);
    const isComplete = requiredFields.every((f) => state[f].val !== '');
    if (!isComplete) return;

    const pBase = converters.P.toBase(state.P.val, state.P.unit);
    const vBase = converters.V.toBase(state.V.val, state.V.unit);
    const nBase = converters.n.toBase(state.n.val, state.n.unit);
    const tBase = converters.T.toBase(state.T.val, state.T.unit);
    const dBase = converters.d.toBase(state.d.val, state.d.unit);
    const mBase = converters.M.toBase(state.M.val, state.M.unit);

    let resBase = 0;
    try {
      if (solveFor !== 'T' && tBase < 0) throw new Error('Temperatura por debajo del cero absoluto (< 0 K).');

      if (mode === 'standard') {
        if (solveFor === 'P') { if (vBase === 0) throw new Error('División por cero'); resBase = (nBase * R * tBase) / vBase; }
        if (solveFor === 'V') { if (pBase === 0) throw new Error('División por cero'); resBase = (nBase * R * tBase) / pBase; }
        if (solveFor === 'n') { if (tBase === 0) throw new Error('División por cero'); resBase = (pBase * vBase) / (R * tBase); }
        if (solveFor === 'T') { if (nBase === 0) throw new Error('División por cero'); resBase = (pBase * vBase) / (nBase * R); }
      } else {
        if (solveFor === 'P') { if (mBase === 0) throw new Error('Masa Molar no puede ser 0'); resBase = (dBase * R * tBase) / mBase; }
        if (solveFor === 'M') { if (pBase === 0) throw new Error('Presión no puede ser 0'); resBase = (dBase * R * tBase) / pBase; }
        if (solveFor === 'd') { if (tBase === 0) throw new Error('Temperatura no puede ser 0 K'); resBase = (pBase * mBase) / (R * tBase); }
        if (solveFor === 'T') { if (dBase === 0) throw new Error('Densidad no puede ser 0'); resBase = (pBase * mBase) / (dBase * R); }
      }

      if (!isFinite(resBase) || (resBase < 0 && solveFor !== 'T')) throw new Error('El cálculo generó valores físicos inválidos.');
      const finalResult = converters[solveFor].fromBase(resBase, state.resultUnit);
      setResult(finalResult.toFixed(4));
    } catch (e) { setErrorMsg(e.message); }
  };

  const updateField = (field, key, val) => setState((prev) => ({ ...prev, [field]: { ...prev[field], [key]: val } }));

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-lg bg-blue-50 border border-blue-100 flex items-start space-x-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
        <div>
          <h3 className="font-semibold text-blue-900">Ley de los Gases Ideales</h3>
          <p className="text-sm text-blue-800 font-mono mt-1">{mode === 'standard' ? 'PV = nRT' : 'PM = dRT'}</p>
          <p className="text-xs text-blue-700 mt-1">Los cálculos se realizan automáticamente basándose en la Ecuación de Estado.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button onClick={() => { setMode('standard'); setSolveFor('P'); }} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${mode === 'standard' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}>
              Estándar (PV=nRT)
            </button>
            <button onClick={() => { setMode('density'); setSolveFor('d'); }} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${mode === 'density' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}>
              Densidad (PM=dRT)
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">¿Qué deseas calcular?</label>
            <select value={solveFor} onChange={(e) => setSolveFor(e.target.value)} className="bg-white text-slate-900 w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
              {mode === 'standard' ? (
                <><option value="P">Presión (P)</option><option value="V">Volumen (V)</option><option value="n">Moles (n)</option><option value="T">Temperatura (T)</option></>
              ) : (
                <><option value="P">Presión (P)</option><option value="d">Densidad (d)</option><option value="M">Masa Molar (M)</option><option value="T">Temperatura (T)</option></>
              )}
            </select>
          </div>

          <InputGroup label="Presión" symbol="P" disabled={solveFor === 'P'} value={state.P.val} unit={state.P.unit} units={UNITS.P} onValueChange={(v) => updateField('P', 'val', v)} onUnitChange={(u) => updateField('P', 'unit', u)} />
          {mode === 'standard' && <InputGroup label="Volumen" symbol="V" disabled={solveFor === 'V'} value={state.V.val} unit={state.V.unit} units={UNITS.V} onValueChange={(v) => updateField('V', 'val', v)} onUnitChange={(u) => updateField('V', 'unit', u)} />}
          {mode === 'standard' && <InputGroup label="Cantidad" symbol="n" disabled={solveFor === 'n'} value={state.n.val} unit={state.n.unit} units={UNITS.n} onValueChange={(v) => updateField('n', 'val', v)} onUnitChange={(u) => updateField('n', 'unit', u)} />}
          {mode === 'density' && <InputGroup label="Densidad" symbol="d" disabled={solveFor === 'd'} value={state.d.val} unit={state.d.unit} units={UNITS.d} onValueChange={(v) => updateField('d', 'val', v)} onUnitChange={(u) => updateField('d', 'unit', u)} />}
          {mode === 'density' && <InputGroup label="Masa Molar" symbol="M" disabled={solveFor === 'M'} value={state.M.val} unit={state.M.unit} units={UNITS.M} onValueChange={(v) => updateField('M', 'val', v)} onUnitChange={(u) => updateField('M', 'unit', u)} />}
          <InputGroup label="Temperatura" symbol="T" disabled={solveFor === 'T'} value={state.T.val} unit={state.T.unit} units={UNITS.T} onValueChange={(v) => updateField('T', 'val', v)} onUnitChange={(u) => updateField('T', 'unit', u)} />
        </div>

        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex flex-col justify-center">
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Unidad del Resultado</label>
            <select value={state.resultUnit} onChange={(e) => setState((prev) => ({ ...prev, resultUnit: e.target.value }))} className="bg-white text-slate-900 w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
              {UNITS[solveFor].map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          {errorMsg ? (
            <div className="mt-2 p-4 bg-red-50 border border-red-200 rounded-lg shadow-sm text-center flex flex-col items-center">
              <AlertCircle className="w-6 h-6 text-red-500 mb-2" />
              <span className="block text-sm font-medium text-red-700">{errorMsg}</span>
            </div>
          ) : result !== null ? (
            <div className="mt-2 p-4 bg-white border border-green-200 rounded-lg shadow-sm text-center">
              <span className="block text-sm text-slate-500 mb-1">Resultado Automático</span>
              <div className="text-3xl font-bold text-slate-800">{result} <span className="text-xl font-medium text-slate-600">{state.resultUnit}</span></div>
            </div>
          ) : (
            <div className="mt-2 p-4 bg-slate-100 border border-slate-200 rounded-lg text-center"><span className="text-sm text-slate-500">Ingresa todos los valores restantes.</span></div>
          )}
        </div>
      </div>
      
      <ConceptualHelpBox 
        title="¿Qué es un Gas Ideal?" 
        content={<>Un gas ideal es un gas teórico compuesto de partículas que se mueven al azar y no interactúan entre sí. La fórmula <strong>PV = nRT</strong> relaciona la Presión (P), el Volumen (V), los Moles (n) y la Temperatura absoluta (T). La Constante R (0.082057 L·atm/mol·K) es el puente lógico que une todas estas unidades físicas.</>} 
      />
    </div>
  );
};

const EmpiricalGasTab = () => {
  const [law, setLaw] = useState('combined');
  const [solveFor, setSolveFor] = useState('P2');
  const [state, setState] = useState({
    P1: { val: '', unit: 'atm' }, V1: { val: '', unit: 'L' }, T1: { val: '', unit: 'K' }, n1: { val: '', unit: 'mol' }, d1: { val: '', unit: 'g/L' },
    P2: { val: '', unit: 'atm' }, V2: { val: '', unit: 'L' }, T2: { val: '', unit: 'K' }, n2: { val: '', unit: 'mol' }, d2: { val: '', unit: 'g/L' },
    resultUnit: 'atm',
  });
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const laws = {
    boyle: { name: 'Ley de Boyle', formula: 'P₁V₁ = P₂V₂', desc: 'Temperatura y moles constantes.', vars: ['P1', 'V1', 'P2', 'V2'] },
    charles: { name: 'Ley de Charles', formula: 'V₁/T₁ = V₂/T₂', desc: 'Presión y moles constantes.', vars: ['V1', 'T1', 'V2', 'T2'] },
    gayLussac: { name: 'Ley de Gay-Lussac', formula: 'P₁/T₁ = P₂/T₂', desc: 'Volumen y moles constantes.', vars: ['P1', 'T1', 'P2', 'T2'] },
    avogadro: { name: 'Ley de Avogadro', formula: 'V₁/n₁ = V₂/n₂', desc: 'Presión y temperatura constantes.', vars: ['V1', 'n1', 'V2', 'n2'] },
    combined: { name: 'Ley Combinada', formula: '(P₁V₁)/T₁ = (P₂V₂)/T₂', desc: 'Moles constantes.', vars: ['P1', 'V1', 'T1', 'P2', 'V2', 'T2'] },
    combinedDensity: { name: 'Ley Combinada (Densidades)', formula: 'P₁/(d₁T₁) = P₂/(d₂T₂)', desc: 'Masa y sustancia constantes.', vars: ['P1', 'd1', 'T1', 'P2', 'd2', 'T2'] },
  };

  useEffect(() => {
    const activeVars = laws[law].vars;
    if (!activeVars.includes(solveFor)) setSolveFor(activeVars[activeVars.length - 1]);
    setResult(null); setErrorMsg('');
  }, [law]);

  useEffect(() => {
    if (state[solveFor]) setState((prev) => ({ ...prev, resultUnit: prev[solveFor].unit }));
    setResult(null); setErrorMsg('');
  }, [solveFor]);

  useEffect(() => { calculate(); }, [state, solveFor, law]);

  const calculate = () => {
    setErrorMsg(''); setResult(null);
    const activeVars = laws[law].vars;
    const requiredFields = activeVars.filter((v) => v !== solveFor);
    const isComplete = requiredFields.every((v) => state[v].val !== '');
    if (!isComplete) return;

    let b = {};
    for (let v of activeVars) {
      if (v !== solveFor) {
        let type = v.charAt(0);
        b[v] = converters[type].toBase(state[v].val, state[v].unit);
        if (type === 'T' && b[v] < 0) { setErrorMsg('Temperatura inválida (< 0 K).'); return; }
      }
    }

    let resBase = 0;
    try {
      if (law === 'boyle') {
        if (solveFor === 'P1') resBase = (b.P2 * b.V2) / b.V1;
        if (solveFor === 'V1') resBase = (b.P2 * b.V2) / b.P1;
        if (solveFor === 'P2') resBase = (b.P1 * b.V1) / b.V2;
        if (solveFor === 'V2') resBase = (b.P1 * b.V1) / b.P2;
      } else if (law === 'charles') {
        if (solveFor === 'V1') resBase = (b.V2 * b.T1) / b.T2;
        if (solveFor === 'T1') resBase = (b.V1 * b.T2) / b.V2;
        if (solveFor === 'V2') resBase = (b.V1 * b.T2) / b.T1;
        if (solveFor === 'T2') resBase = (b.V2 * b.T1) / b.V1;
      } else if (law === 'gayLussac') {
        if (solveFor === 'P1') resBase = (b.P2 * b.T1) / b.T2;
        if (solveFor === 'T1') resBase = (b.P1 * b.T2) / b.P2;
        if (solveFor === 'P2') resBase = (b.P1 * b.T2) / b.T1;
        if (solveFor === 'T2') resBase = (b.P2 * b.T1) / b.P1;
      } else if (law === 'avogadro') {
        if (solveFor === 'V1') resBase = (b.V2 * b.n1) / b.n2;
        if (solveFor === 'n1') resBase = (b.V1 * b.n2) / b.V2;
        if (solveFor === 'V2') resBase = (b.V1 * b.n2) / b.n1;
        if (solveFor === 'n2') resBase = (b.V2 * b.n1) / b.V1;
      } else if (law === 'combined') {
        if (solveFor === 'P1') resBase = (b.P2 * b.V2 * b.T1) / (b.T2 * b.V1);
        if (solveFor === 'V1') resBase = (b.P2 * b.V2 * b.T1) / (b.T2 * b.P1);
        if (solveFor === 'T1') resBase = (b.P1 * b.V1 * b.T2) / (b.P2 * b.V2);
        if (solveFor === 'P2') resBase = (b.P1 * b.V1 * b.T2) / (b.T1 * b.V2);
        if (solveFor === 'V2') resBase = (b.P1 * b.V1 * b.T2) / (b.T1 * b.P2);
        if (solveFor === 'T2') resBase = (b.P2 * b.V2 * b.T1) / (b.P1 * b.V1);
      } else if (law === 'combinedDensity') {
        if (solveFor === 'P1') resBase = (b.P2 * b.d1 * b.T1) / (b.T2 * b.d2);
        if (solveFor === 'd1') resBase = (b.P1 * b.d2 * b.T2) / (b.P2 * b.T1);
        if (solveFor === 'T1') resBase = (b.P1 * b.d2 * b.T2) / (b.P2 * b.d1);
        if (solveFor === 'P2') resBase = (b.P1 * b.d2 * b.T2) / (b.T1 * b.d1);
        if (solveFor === 'd2') resBase = (b.P2 * b.d1 * b.T1) / (b.P1 * b.T2);
        if (solveFor === 'T2') resBase = (b.P2 * b.d1 * b.T1) / (b.P1 * b.d2);
      }

      if (!isFinite(resBase) || (resBase < 0 && solveFor.charAt(0) !== 'T')) throw new Error('Cálculo inválido');
      const finalResult = converters[solveFor.charAt(0)].fromBase(resBase, state.resultUnit);
      setResult(finalResult.toFixed(4));
    } catch (e) { setErrorMsg('Aviso: ' + e.message); }
  };

  const updateField = (field, key, val) => setState((prev) => ({ ...prev, [field]: { ...prev[field], [key]: val } }));
  const activeVars = laws[law].vars;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Seleccionar Ley</label>
          <select value={law} onChange={(e) => setLaw(e.target.value)} className="bg-white text-slate-900 w-full px-3 py-2 border border-slate-300 rounded-md">
            {Object.entries(laws).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Variable a calcular</label>
          <select value={solveFor} onChange={(e) => setSolveFor(e.target.value)} className="bg-white text-slate-900 w-full px-3 py-2 border border-slate-300 rounded-md">
            {activeVars.map((v) => <option key={v} value={v}>{v.charAt(0) === 'd' ? 'Densidad (d)' : v.charAt(0) === 'n' ? 'Moles (n)' : v.charAt(0) + ' (Estado ' + v.charAt(1) + ')'}</option>)}
          </select>
        </div>
      </div>
      <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100 text-center">
        <h3 className="font-semibold text-emerald-900 font-mono text-lg">{laws[law].formula}</h3>
        <p className="text-sm text-emerald-800 mt-1">{laws[law].desc}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4 p-4 border border-slate-200 rounded-xl bg-white shadow-sm">
          <h4 className="font-medium text-slate-800 border-b pb-2">Estado 1 (Inicial)</h4>
          {activeVars.includes('P1') && <InputGroup label="Presión 1" symbol="P₁" disabled={solveFor === 'P1'} value={state.P1.val} unit={state.P1.unit} units={UNITS.P} onValueChange={(v) => updateField('P1', 'val', v)} onUnitChange={(u) => updateField('P1', 'unit', u)} />}
          {activeVars.includes('V1') && <InputGroup label="Volumen 1" symbol="V₁" disabled={solveFor === 'V1'} value={state.V1.val} unit={state.V1.unit} units={UNITS.V} onValueChange={(v) => updateField('V1', 'val', v)} onUnitChange={(u) => updateField('V1', 'unit', u)} />}
          {activeVars.includes('T1') && <InputGroup label="Temperatura 1" symbol="T₁" disabled={solveFor === 'T1'} value={state.T1.val} unit={state.T1.unit} units={UNITS.T} onValueChange={(v) => updateField('T1', 'val', v)} onUnitChange={(u) => updateField('T1', 'unit', u)} />}
          {activeVars.includes('n1') && <InputGroup label="Moles 1" symbol="n₁" disabled={solveFor === 'n1'} value={state.n1.val} unit={state.n1.unit} units={UNITS.n} onValueChange={(v) => updateField('n1', 'val', v)} onUnitChange={(u) => updateField('n1', 'unit', u)} />}
          {activeVars.includes('d1') && <InputGroup label="Densidad 1" symbol="d₁" disabled={solveFor === 'd1'} value={state.d1.val} unit={state.d1.unit} units={UNITS.d} onValueChange={(v) => updateField('d1', 'val', v)} onUnitChange={(u) => updateField('d1', 'unit', u)} />}
        </div>
        <div className="space-y-4 p-4 border border-slate-200 rounded-xl bg-white shadow-sm flex flex-col">
          <h4 className="font-medium text-slate-800 border-b pb-2">Estado 2 (Final)</h4>
          <div className="flex-grow space-y-4">
            {activeVars.includes('P2') && <InputGroup label="Presión 2" symbol="P₂" disabled={solveFor === 'P2'} value={state.P2.val} unit={state.P2.unit} units={UNITS.P} onValueChange={(v) => updateField('P2', 'val', v)} onUnitChange={(u) => updateField('P2', 'unit', u)} />}
            {activeVars.includes('V2') && <InputGroup label="Volumen 2" symbol="V₂" disabled={solveFor === 'V2'} value={state.V2.val} unit={state.V2.unit} units={UNITS.V} onValueChange={(v) => updateField('V2', 'val', v)} onUnitChange={(u) => updateField('V2', 'unit', u)} />}
            {activeVars.includes('T2') && <InputGroup label="Temperatura 2" symbol="T₂" disabled={solveFor === 'T2'} value={state.T2.val} unit={state.T2.unit} units={UNITS.T} onValueChange={(v) => updateField('T2', 'val', v)} onUnitChange={(u) => updateField('T2', 'unit', u)} />}
            {activeVars.includes('n2') && <InputGroup label="Moles 2" symbol="n₂" disabled={solveFor === 'n2'} value={state.n2.val} unit={state.n2.unit} units={UNITS.n} onValueChange={(v) => updateField('n2', 'val', v)} onUnitChange={(u) => updateField('n2', 'unit', u)} />}
            {activeVars.includes('d2') && <InputGroup label="Densidad 2" symbol="d₂" disabled={solveFor === 'd2'} value={state.d2.val} unit={state.d2.unit} units={UNITS.d} onValueChange={(v) => updateField('d2', 'val', v)} onUnitChange={(u) => updateField('d2', 'unit', u)} />}
          </div>
          <div className="pt-4 border-t mt-auto">
            <div className="flex flex-col space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Unidad esperada:</label>
                <select value={state.resultUnit} onChange={(e) => setState((prev) => ({ ...prev, resultUnit: e.target.value }))} className="bg-white text-slate-900 w-full px-3 py-2 border border-slate-300 rounded-md text-sm">
                  {UNITS[solveFor.charAt(0)] && UNITS[solveFor.charAt(0)].map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              {errorMsg ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md text-center text-sm text-red-600 font-medium flex items-center justify-center space-x-2"><AlertCircle className="w-4 h-4" /><span>{errorMsg}</span></div>
              ) : result !== null ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-center"><div className="text-2xl font-bold text-emerald-800">{solveFor.charAt(0)}₂ = {result} <span className="text-base text-emerald-600">{state.resultUnit}</span></div></div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-center text-sm text-slate-500">Ingresa todos los datos requeridos</div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <ConceptualHelpBox 
        title="Leyes Empíricas de los Gases" 
        content={<>Las leyes empíricas (Boyle, Charles, Gay-Lussac) describen cómo cambia el estado de un gas cuando una o más variables se mantienen constantes. Por ejemplo, la <strong>Ley de Boyle</strong> dicta que si mantienes la temperatura constante, al disminuir el volumen, la presión aumentará. Se usan para predecir el comportamiento del gas entre un Estado 1 inicial y un Estado 2 final.</>} 
      />
    </div>
  );
};

// --- NUEVA PESTAÑA: LEY DE DALTON ---
const DaltonLawTab = () => {
  const [gases, setGases] = useState([{ id: 1, pVal: '', pUnit: 'atm' }, { id: 2, pVal: '', pUnit: 'atm' }]);
  const [targetUnit, setTargetUnit] = useState('atm');
  const [totalPressure, setTotalPressure] = useState(0);

  const addGas = () => setGases([...gases, { id: Date.now(), pVal: '', pUnit: 'atm' }]);
  
  const removeGas = (idToRemove) => {
    if (gases.length > 2) {
      setGases(gases.filter(g => g.id !== idToRemove));
    }
  };

  const updateGas = (id, field, value) => {
    setGases(gases.map(g => g.id === id ? { ...g, [field]: value } : g));
  };

  useEffect(() => {
    let sumBase = 0;
    gases.forEach(g => {
      if (g.pVal !== '') {
        sumBase += converters.P.toBase(g.pVal, g.pUnit);
      }
    });
    const finalResult = converters.P.fromBase(sumBase, targetUnit);
    setTotalPressure(finalResult);
  }, [gases, targetUnit]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="p-4 rounded-lg bg-teal-50 border border-teal-100 flex items-start space-x-3">
        <Wind className="w-5 h-5 text-teal-600 mt-0.5" />
        <div>
          <h3 className="font-semibold text-teal-900">Ley de Presiones Parciales (Dalton)</h3>
          <p className="text-sm text-teal-800 font-mono mt-1">P_total = P₁ + P₂ + ... + Pₙ</p>
          <p className="text-xs text-teal-700 mt-1">La presión total de una mezcla de gases es igual a la suma de las presiones que ejercería cada gas de forma independiente.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-slate-800">Gases en la mezcla</h4>
            <button onClick={addGas} className="flex items-center space-x-1 text-sm text-teal-600 hover:text-teal-700 font-medium bg-teal-50 px-3 py-1.5 rounded-md transition-colors">
              <Plus className="w-4 h-4" /> <span>Añadir Gas</span>
            </button>
          </div>
          
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {gases.map((gas, index) => (
              <div key={gas.id} className="flex items-end space-x-2 bg-white p-3 border border-slate-200 rounded-lg shadow-sm animate-fade-in">
                <div className="flex-grow">
                  <InputGroup 
                    label={`Gas ${index + 1}`} 
                    symbol={`P${index + 1}`} 
                    value={gas.pVal} 
                    unit={gas.pUnit} 
                    units={UNITS.P} 
                    onValueChange={(v) => updateGas(gas.id, 'pVal', v)} 
                    onUnitChange={(u) => updateGas(gas.id, 'pUnit', u)} 
                  />
                </div>
                {gases.length > 2 && (
                  <button onClick={() => removeGas(gas.id)} className="p-2 mb-0.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors" title="Eliminar gas">
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col justify-center">
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Unidad del Resultado Total</label>
            <select value={targetUnit} onChange={(e) => setTargetUnit(e.target.value)} className="bg-white text-slate-900 w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-teal-500 focus:border-teal-500">
              {UNITS.P.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          
          <div className="mt-2 p-6 bg-white border border-teal-200 rounded-xl shadow-sm text-center">
            <span className="block text-sm text-slate-500 mb-2">Presión Total Mezcla</span>
            <div className="text-4xl font-bold text-teal-700 break-all">
              {totalPressure > 0 ? totalPressure.toFixed(4) : "0.0000"} 
            </div>
            <div className="text-xl font-medium text-teal-500 mt-1">{targetUnit}</div>
          </div>
        </div>
      </div>
      <ConceptualHelpBox 
        title="¿Por qué las presiones se suman?" 
        content={<>Según John Dalton, en una mezcla de gases que no reaccionan químicamente entre sí, cada gas se expande hasta llenar el contenedor y ejerce la misma presión que si estuviera solo. Esta presión individual se llama <strong>Presión Parcial</strong>. Esto convierte a la Ley de Dalton en una herramienta clave para cálculos complejos con mezclas de gases en el laboratorio.</>} 
      />
    </div>
  );
};

const MolesTab = () => {
  const [molarMassInput, setMolarMassInput] = useState('');
  const [solveFor, setSolveFor] = useState('n');
  const [givenValue, setGivenValue] = useState('');
  const [massUnit, setMassUnit] = useState('g');

  let finalResult = null;
  const molarMass = parseFloat(molarMassInput);

  if (!isNaN(molarMass) && molarMass > 0 && givenValue !== '') {
    const val = parseFloat(givenValue);
    if (!isNaN(val)) {
      if (solveFor === 'n') {
        const baseMassInGrams = converters.m.toBase(val, massUnit);
        finalResult = (baseMassInGrams / molarMass).toFixed(4);
      } else {
        const baseMassInGrams = val * molarMass;
        finalResult = converters.m.fromBase(baseMassInGrams, massUnit).toFixed(4);
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="p-4 rounded-lg bg-orange-50 border border-orange-100 flex items-start space-x-3">
        <Scale className="w-5 h-5 text-orange-600 mt-0.5" />
        <div>
          <h3 className="font-semibold text-orange-900">Calculadora de Moles y Masa</h3>
          <p className="text-sm text-orange-800 font-mono mt-1">n = m / M.M</p>
          <p className="text-xs text-orange-700 mt-1">Calcula la cantidad de sustancia (moles) o la masa con soporte para conversiones (kg, g, mg).</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Masa Molar (M.M)</label>
            <div className="flex rounded-lg shadow-sm">
              <input type="number" value={molarMassInput} onChange={(e) => setMolarMassInput(e.target.value)} className="bg-white text-slate-900 flex-1 block w-full px-4 py-3 border border-slate-300 rounded-none rounded-l-lg text-xl" placeholder="Ej: 18.015" />
              <span className="inline-flex items-center px-4 rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 text-slate-500 font-medium">g/mol</span>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-100">
            <label className="block text-sm font-medium text-slate-700 mb-2">¿Qué deseas calcular?</label>
            <select value={solveFor} onChange={(e) => { setSolveFor(e.target.value); setGivenValue(''); }} className="bg-white text-slate-900 block w-full px-4 py-3 border border-slate-300 rounded-lg cursor-pointer">
              <option value="n">Moles (n) a partir de masa</option>
              <option value="m">Masa (m) a partir de moles</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">{solveFor === 'n' ? 'Masa dada (m)' : 'Moles dados (n)'}</label>
            <div className="flex rounded-lg shadow-sm">
              <input type="number" value={givenValue} onChange={(e) => setGivenValue(e.target.value)} className="bg-white text-slate-900 flex-1 block w-full px-4 py-3 border border-slate-300 rounded-none rounded-l-lg text-lg" placeholder="0.00" />
              {solveFor === 'n' ? (
                <select value={massUnit} onChange={(e) => setMassUnit(e.target.value)} className="bg-slate-50 text-slate-900 px-3 py-3 border border-l-0 border-slate-300 rounded-r-lg font-medium cursor-pointer">
                  {UNITS.m.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              ) : (
                <span className="inline-flex items-center px-4 rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 text-slate-500 font-medium">mol</span>
              )}
            </div>
            {solveFor === 'm' && (
              <div className="mt-4">
                <label className="block text-xs font-medium text-slate-500 mb-1">Unidad de masa esperada:</label>
                <select value={massUnit} onChange={(e) => setMassUnit(e.target.value)} className="bg-slate-50 text-slate-900 block w-full px-3 py-2 border border-slate-300 rounded-md text-sm cursor-pointer">
                  {UNITS.m.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            )}
          </div>
        </div>
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col justify-center items-center text-center">
          {isNaN(molarMass) || molarMass <= 0 ? (
            <div className="text-slate-400"><Scale className="w-12 h-12 mx-auto mb-3 opacity-20" /><p>Ingresa la masa molar primero</p></div>
          ) : givenValue === '' ? (
            <div className="text-slate-400"><p>Ingresa el valor numérico para calcular</p></div>
          ) : (
            <div className="animate-fade-in w-full">
              <span className="block text-sm text-slate-500 mb-2">Resultado de {solveFor === 'n' ? 'Moles (n)' : 'Masa (m)'}</span>
              <div className="text-5xl font-bold text-orange-600 bg-white py-6 px-4 rounded-xl border border-orange-100 shadow-sm break-all">
                {finalResult}
                <span className="text-xl sm:text-2xl font-medium text-orange-400 ml-2">{solveFor === 'n' ? 'mol' : massUnit}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <ConceptualHelpBox 
        title="¿Qué es un Mol?" 
        content={<>El Mol es la unidad científica para medir la "cantidad de sustancia". Debido a que los átomos son minúsculos, los agrupamos en moles (donde 1 mol equivale al número de Avogadro: 6.022 × 10²³ partículas). La Masa Molar (M.M) es simplemente lo que pesa exactamente un mol de esa sustancia.</>} 
      />
    </div>
  );
};

const MolarMassTab = () => {
  const [formula, setFormula] = useState('');
  const [mass, setMass] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!formula.trim()) { setMass(null); setError(false); return; }
    const regex = /([A-Z][a-z]*)(\d*)/g;
    let match; let totalMass = 0; let hasError = false; let foundElements = false;
    let cleanFormula = formula.replace(/\s+/g, '');
    regex.lastIndex = 0;
    let elementsMatched = '';

    while ((match = regex.exec(cleanFormula)) !== null) {
      foundElements = true;
      const element = match[1];
      const quantityStr = match[2];
      const quantity = quantityStr ? parseInt(quantityStr) : 1;
      elementsMatched += match[0];
      if (PERIODIC_TABLE[element]) { totalMass += PERIODIC_TABLE[element] * quantity; } else { hasError = true; break; }
    }
    if (elementsMatched !== cleanFormula || !foundElements || hasError) { setError(true); setMass(null); } else { setError(false); setMass(totalMass.toFixed(3)); }
  }, [formula]);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-100 flex items-start space-x-3">
        <FlaskConical className="w-5 h-5 text-indigo-600 mt-0.5" />
        <div>
          <h3 className="font-semibold text-indigo-900">Calculadora de Masa Molar Simple</h3>
          <p className="text-sm text-indigo-800 mt-1">Solo ingresa la fórmula para obtener la masa molar base (Ej: <strong>H2O</strong>).</p>
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Fórmula Química</label>
          <input type="text" value={formula} onChange={(e) => setFormula(e.target.value)} className="bg-white text-slate-900 block w-full px-4 py-3 border border-slate-300 rounded-lg text-xl font-mono" placeholder="Ej: NaCl" />
        </div>
        <div className="pt-4 border-t border-slate-100 min-h-[100px] flex items-center justify-center">
          {error ? (
            <div className="text-red-500 flex items-center space-x-2"><AlertCircle className="w-5 h-5" /><span className="font-medium">Fórmula inválida o elemento no reconocido</span></div>
          ) : mass !== null ? (
            <div className="text-center animate-fade-in"><span className="block text-sm text-slate-500 mb-1">Masa Molar Calculada</span><div className="text-4xl font-bold text-indigo-700">{mass} <span className="text-xl font-medium text-indigo-500">g/mol</span></div></div>
          ) : (
            <span className="text-slate-400">Ingresa una fórmula para calcular</span>
          )}
        </div>
      </div>
      
      <ConceptualHelpBox 
        title="¿Cómo se calcula la Masa Molar?" 
        content={<>La masa molar se calcula sumando el peso atómico (sacado de la tabla periódica) de cada átomo en una molécula. Por ejemplo, en el agua (H2O), sumamos el peso de dos átomos de Hidrógeno (1.008 × 2) más un átomo de Oxígeno (15.999), dándonos aproximadamente 18.015 g/mol.</>} 
      />
    </div>
  );
};

const ConverterTab = () => {
  const [type, setType] = useState('P');
  const [val, setVal] = useState('');
  const [fromU, setFromU] = useState('atm');
  const [toU, setToU] = useState('mmHg');

  useEffect(() => { setFromU(UNITS[type][0]); setToU(UNITS[type][1] || UNITS[type][0]); setVal(''); }, [type]);

  let result = '';
  if (val !== '') {
    const base = converters[type].toBase(val, fromU);
    result = converters[type].fromBase(base, toU);
    if (result < 0.0001 || result > 100000) result = result.toExponential(4);
    else result = Number(result.toFixed(5)).toString();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {['P', 'V', 'T', 'd', 'm'].map((t) => (
          <button key={t} onClick={() => setType(t)} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${type === t ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            {t === 'P' ? 'Presión' : t === 'V' ? 'Volumen' : t === 'T' ? 'Temperatura' : t === 'd' ? 'Densidad' : 'Masa'}
          </button>
        ))}
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-700 mb-1">De</label>
          <div className="flex rounded-md shadow-sm">
            <input type="number" value={val} onChange={(e) => setVal(e.target.value)} className="bg-white text-slate-900 flex-1 block w-full px-3 py-3 border border-slate-300 rounded-none rounded-l-md text-lg" placeholder="0" />
            <select value={fromU} onChange={(e) => setFromU(e.target.value)} className="bg-slate-50 text-slate-900 px-3 py-3 border border-l-0 border-slate-300 rounded-r-md font-medium">
              {UNITS[type].map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
        <div className="flex-none p-2 bg-slate-50 rounded-full border border-slate-200"><ArrowRightLeft className="w-6 h-6 text-slate-400 rotate-90 md:rotate-0" /></div>
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-700 mb-1">A</label>
          <div className="flex rounded-md shadow-sm">
            <input type="text" readOnly value={result} className="bg-slate-100 text-blue-700 flex-1 block w-full px-3 py-3 border border-slate-300 rounded-none rounded-l-md text-lg font-bold" placeholder="Resultado" />
            <select value={toU} onChange={(e) => setToU(e.target.value)} className="bg-white text-slate-900 px-3 py-3 border border-l-0 border-slate-300 rounded-r-md font-medium">
              {UNITS[type].map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </div>
      
      <ConceptualHelpBox 
        title="¿Por qué necesitamos hacer conversiones?" 
        content={<>En la química internacional, los científicos usan distintas unidades para medir. Por ejemplo, en Europa se suele usar los Pascales (Pa) para la presión, mientras que en los laboratorios se usan a menudo las atmósferas (atm) o los milímetros de mercurio (mmHg). Este conversor estandariza todo a la unidad base que necesitan las fórmulas.</>} 
      />
    </div>
  );
};

// --- APP PRINCIPAL ---
export default function App() {
  const [activeTab, setActiveTab] = useState('ideal');
  const [showManual, setShowManual] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans py-8 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
              <Beaker className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Calculadora de Gases Universitaria
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl mx-auto">
            ¡Resuelve ejercicios termodinámicos, mezcla de presiones y averigua pesos molares súper rápido!
          </p>
        </div>

        {/* Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-2 flex flex-wrap gap-2">
          <button onClick={() => setActiveTab('ideal')} className={`flex-1 min-w-[120px] flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'ideal' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
            <Beaker className="w-5 h-5" /><span>Gas Ideal</span>
          </button>
          <button onClick={() => setActiveTab('empirical')} className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'empirical' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
            <Wind className="w-5 h-5" /><span>Leyes Empíricas</span>
          </button>
          <button onClick={() => setActiveTab('dalton')} className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dalton' ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
            <Wind className="w-5 h-5" /><span>Ley de Dalton</span>
          </button>
          <button onClick={() => setActiveTab('moles')} className={`flex-1 min-w-[130px] flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'moles' ? 'bg-orange-50 text-orange-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
            <Scale className="w-5 h-5" /><span>Moles/Masa</span>
          </button>
          <button onClick={() => setActiveTab('molar')} className={`flex-1 min-w-[130px] flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'molar' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
            <FlaskConical className="w-5 h-5" /><span>Masa Molar</span>
          </button>
          <button onClick={() => setActiveTab('converter')} className={`flex-1 min-w-[120px] flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'converter' ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
            <ArrowRightLeft className="w-5 h-5" /><span>Conversor</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
          {activeTab === 'ideal' && <IdealGasTab />}
          {activeTab === 'empirical' && <EmpiricalGasTab />}
          {activeTab === 'dalton' && <DaltonLawTab />}
          {activeTab === 'moles' && <MolesTab />}
          {activeTab === 'molar' && <MolarMassTab />}
          {activeTab === 'converter' && <ConverterTab />}
        </div>
      </div>

      {/* --- BOTÓN FLOTANTE DEL MANUAL --- */}
      <button
        onClick={() => setShowManual(true)}
        className="fixed bottom-6 right-6 z-40 bg-white border-2 border-blue-500 text-blue-600 p-3 sm:px-5 sm:py-3 rounded-full shadow-xl hover:bg-blue-50 hover:-translate-y-1 transition-all flex items-center gap-2 group font-semibold"
      >
        <BookOpen className="w-6 h-6 group-hover:-rotate-12 transition-transform" />
        <span className="hidden sm:inline">Manual de Uso</span>
      </button>

      {/* --- RENDERIZADO DEL MODAL MAGICO --- */}
      {showManual && <UserManualModal onClose={() => setShowManual(false)} />}
      
    </div>
  );
}