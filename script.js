const dataNNN = {
    especialidades: [
        { id: "14", nombre: "Enfermería de Diabetes" },
        { id: "19", nombre: "Enfermería de Manejo del Dolor" },
        { id: "9", nombre: "Enfermería de Cuidados Intensivos" },
        { id: "31", nombre: "Psiquiatría - Salud Mental" },
        { id: "16", nombre: "Heridas y Ostomías" }
    ],
    nandas: {
        "14": [{ id: "00179", label: "Riesgo de nivel de glucemia inestable" }, { id: "00126", label: "Conocimientos deficientes" }],
        "19": [{ id: "00132", label: "Dolor agudo" }, { id: "00133", label: "Dolor crónico" }],
        "9": [{ id: "00030", label: "Deterioro del intercambio de gases" }, { id: "00200", label: "Riesgo de disminución de la perfusión tisular cardíaca" }],
        "31": [{ id: "00146", label: "Ansiedad" }, { id: "00120", label: "Baja autoestima situada" }],
        "16": [{ id: "00046", label: "Deterioro de la integridad cutánea" }, { id: "00047", label: "Riesgo de deterioro de la integridad cutánea" }]
    },
    relaciones: {
        "00179": {
            noc: [{ id: "2300", label: "Nivel de glucemia", indicadores: [{id:"230001", txt:"Concentración de glucosa en sangre"}] }],
            nic: [{ id: "2120", label: "Manejo de la hiperglucemia", actividades: [{id:"212001", txt:"Vigilar niveles de glucosa"}, {id:"212005", txt:"Observar si hay signos de deshidratación"}] }]
        },
        "00132": {
            noc: [{ id: "2102", label: "Nivel del dolor", indicadores: [{id:"210201", txt:"Dolor referido"}, {id:"210206", txt:"Expresiones faciales de dolor"}] }],
            nic: [{ id: "2210", label: "Administración de analgésicos", actividades: [{id:"221001", txt:"Comprobar órdenes médicas (dosis y frecuencia)"}, {id:"221007", txt:"Evaluar la eficacia del analgésico"}] }]
        },
        "00030": {
            noc: [{ id: "0402", label: "Estado respiratorio: intercambio gaseoso", indicadores: [{id:"040203", txt:"Saturación de oxígeno"}, {id:"040211", txt:"PaO2 (presión parcial de oxígeno)"}] }],
            nic: [{ id: "3320", label: "Oxigenoterapia", actividades: [{id:"332001", txt:"Eliminar secreciones bucales, nasales y traqueales"}, {id:"332006", txt:"Mantener la permeabilidad de las vías aéreas"}] }]
        },
        "00146": {
            noc: [{ id: "1402", label: "Autocontrol de la ansiedad", indicadores: [{id:"140204", txt:"Busca información para reducir la ansiedad"}, {id:"140217", txt:"Controla la respuesta de ansiedad"}] }],
            nic: [{ id: "5820", label: "Disminución de la ansiedad", actividades: [{id:"582001", txt:"Utilizar un enfoque sereno que dé seguridad"}, {id:"582015", txt:"Instruir al paciente sobre técnicas de relajación"}] }]
        },
        "00046": {
            noc: [{ id: "1101", label: "Integridad tisular: piel y membranas mucosas", indicadores: [{id:"110101", txt:"Temperatura de la piel"}, {id:"110113", txt:"Integridad de la piel"}] }],
            nic: [{ id: "3590", label: "Vigilancia de la piel", actividades: [{id:"359001", txt:"Observar si hay enrojecimiento, calor extremo, edema"}, {id:"359008", txt:"Observar si hay zonas de presión y fricción"}] }]
        }
    }
};

let planActual = { nandas: [], nocs: [], nics: [], actividadesSeleccionadas: new Set() };
let espId = null;

// BUSCADOR
function renderEsp(f = "") {
    const c = document.getElementById('lista-especialidades');
    c.innerHTML = "";
    dataNNN.especialidades.filter(x => x.nombre.toLowerCase().includes(f.toLowerCase()) || x.id.includes(f)).forEach(e => {
        const d = document.createElement('div');
        d.className = `p-2 text-xs font-bold cursor-pointer transition-all border-b border-slate-50 ${espId === e.id ? 'bg-[#005596] text-white' : 'bg-white hover:bg-slate-50 text-slate-700'}`;
        d.innerHTML = `<span class="font-mono opacity-60 mr-2">[${e.id}]</span> ${e.nombre}`;
        d.onclick = () => { espId = e.id; renderEsp(f); cargarNandas(e.id); };
        c.appendChild(d);
    });
}

function cargarNandas(id) {
    const s = document.getElementById('select-nanda');
    s.disabled = false;
    s.innerHTML = '<option value="">+ Añadir NANDA...</option>';
    dataNNN.nandas[id]?.forEach(n => s.innerHTML += `<option value="${n.id}">[${n.id}] ${n.label}</option>`);
}

document.getElementById('filter-especialidad').oninput = (e) => renderEsp(e.target.value);
renderEsp();

// PLAN
document.getElementById('select-nanda').onchange = (e) => {
    const id = e.target.value;
    if (!id || planActual.nandas.find(n => n.id === id)) return;
    planActual.nandas.push({ id, label: e.target.options[e.target.selectedIndex].text });
    const rel = dataNNN.relaciones[id];
    if (rel) {
        rel.noc.forEach(n => { if (!planActual.nocs.find(p => p.id === n.id)) planActual.nocs.push({...n, scores: {}}); });
        rel.nic.forEach(n => { if (!planActual.nics.find(p => p.id === n.id)) planActual.nics.push(n); });
    }
    renderPlan();
    e.target.value = "";
};

function renderPlan() {
    // NANDA
    document.getElementById('resumen-nanda').innerHTML = planActual.nandas.length 
        ? planActual.nandas.map(n => `<span class="bg-[#005596] text-white px-3 py-1 rounded text-[11px] font-bold shadow-sm">${n.label}</span>`).join('')
        : "No se han seleccionado diagnósticos...";

    // NOC
    document.getElementById('contenedor-noc').innerHTML = planActual.nocs.map(noc => `
        <div class="p-4 bg-emerald-50 rounded border border-emerald-100 mb-3">
            <h4 class="font-bold text-emerald-900 text-[11px] mb-3 font-mono">[${noc.id}] ${noc.label}</h4>
            ${noc.indicadores.map((ind, i) => `
                <div class="flex items-center justify-between bg-white p-2 rounded border border-emerald-100 mb-1">
                    <span class="text-[10px] font-bold text-slate-600 font-mono">[${ind.id}] ${ind.txt}</span>
                    <div class="flex gap-1">
                        ${[1,2,3,4,5].map(v => `<button onclick="setScore('${noc.id}', ${i}, ${v})" class="w-6 h-6 rounded text-[10px] font-bold border ${noc.scores[i] === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200'}">${v}</button>`).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `).join('');

    // NIC
    document.getElementById('contenedor-nic').innerHTML = planActual.nics.map(nic => `
        <div class="p-4 bg-amber-50 rounded border border-amber-100 mb-3">
            <h4 class="font-bold text-amber-900 text-[11px] mb-3 font-mono">[${nic.id}] ${nic.label}</h4>
            <div class="space-y-1">
                ${nic.actividades.map(act => `
                    <label class="flex items-start gap-2 p-2 bg-white rounded border border-transparent hover:border-amber-200 cursor-pointer ${planActual.actividadesSeleccionadas.has(act.id) ? 'bg-amber-100/50 border-amber-300' : ''}">
                        <input type="checkbox" class="mt-0.5" ${planActual.actividadesSeleccionadas.has(act.id) ? 'checked' : ''} onchange="toggleAct('${act.id}', this.checked)">
                        <span class="text-[10px] font-medium text-slate-700 font-bold"><span class="font-mono text-amber-600 mr-1">[${act.id}]</span>${act.txt}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function setScore(id, i, v) { planActual.nocs.find(x => x.id === id).scores[i] = v; renderPlan(); }
function toggleAct(id, c) { if(c) planActual.actividadesSeleccionadas.add(id); else planActual.actividadesSeleccionadas.delete(id); renderPlan(); }

async function copySection(tipo) {
    let t = "";
    if(tipo==='nanda') t = planActual.nandas.map(n => n.label).join('\n');
    if(tipo==='noc') t = planActual.nocs.map(n => `[${n.id}] ${n.label}\n` + n.indicadores.map((ind, i) => `  - [${ind.id}] ${ind.txt}: ${n.scores[i] || '0'}/5`).join('\n')).join('\n');
    if(tipo==='nic') t = planActual.nics.map(n => {
        const sel = n.actividades.filter(a => planActual.actividadesSeleccionadas.has(a.id));
        return `[${n.id}] ${n.label}\n` + sel.map(a => `  - [${a.id}] ${a.txt}`).join('\n');
    }).join('\n');
    await navigator.clipboard.writeText(t);
    alert("Copiado al portapapeles con éxito.");
}

document.getElementById('btn-reset').onclick = () => location.reload();