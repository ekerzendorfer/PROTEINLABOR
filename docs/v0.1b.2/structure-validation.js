/* PROTEINLABOR V0.1b.2: conservative, synchronous structure inspection.
   Browser integration: insert this script after loading 3Dmol and call
   inspectStructureText(text, 'pdb' | 'cif' | 'mmcif'). No viewer is mutated.
   This checks file/sequence semantics, not experimental or folding quality. */
(function () {
  "use strict";
  const LIMIT = 10 * 1024 * 1024;
  const AA = Object.freeze(Object.assign(Object.create(null), { ALA:"A", ARG:"R", ASN:"N", ASP:"D", CYS:"C",
    GLN:"Q", GLU:"E", GLY:"G", HIS:"H", ILE:"I", LEU:"L", LYS:"K",
    MET:"M", PHE:"F", PRO:"P", SER:"S", THR:"T", TRP:"W", TYR:"Y", VAL:"V" }));
  const MODIFIED = new Set(["UNK", "MSE", "SEP", "TPO", "PTR", "HYP", "CSO",
    "CSD", "CME", "KCX", "MLY", "M3L", "FME", "PCA", "HIC", "DAL",
    "DAR", "DSG", "DAS", "DCY", "DGN", "DGL", "DHI", "DIL", "DLE",
    "DLY", "DME", "DPN", "DPR", "DSN", "DTH", "DTR", "DTY", "DVA"]);
  const NONPROTEIN = new Set(["A", "C", "G", "U", "I", "T", "N", "DA", "DC",
    "DG", "DT", "DI", "DU", "DN", "HOH", "WAT", "DOD", "H2O"]);
  const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  const missing = value => value == null || value === "" || value === "." || value === "?";
  const keyOf = (chain, resi, icode) => JSON.stringify([chain, Number(resi), icode || ""]);
  function fail(message) { throw new Error("Strukturimport: " + message); }
  function numeric(value, location) {
    const text = String(value == null ? "" : value).trim();
    if (!NUMBER.test(text) || !Number.isFinite(Number(text))) {
      fail(location + " enthält keine endliche numerische Koordinate.");
    }
    return Number(text);
  }
  function residueNumber(value, location) {
    const text = String(value == null ? "" : value).trim();
    if (!/^[+-]?\d+$/.test(text) || !Number.isSafeInteger(Number(text))) {
      fail(location + ": Nichtganzzahlige oder fehlende Restkennungen werden in dieser Version nicht unterstützt.");
    }
    return Number(text);
  }
  function checkSize(text) {
    let bytes = 0;
    for (const c of text) {
      const n = c.codePointAt(0);
      bytes += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
      if (bytes > LIMIT) fail("Die Datei ist größer als 10 MiB.");
    }
    if (!text.trim()) fail("Die Datei ist leer.");
  }

  function readPDB(text) {
    const atoms = [], methods = [];
    let modelCount = 0, inModel = false, endedModel = false, endSeen = false;
    const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i], record = line.slice(0, 6).trim(), where = "PDB-Zeile " + (i + 1);
      if (record === "MODEL") {
        if (++modelCount > 1 || atoms.length || inModel || endedModel || endSeen) {
          fail("Mehrere oder uneindeutig begrenzte PDB-Modelle werden noch nicht unterstützt. Bitte genau ein Modell verwenden.");
        }
        const id = line.slice(10, 14).trim();
        if (!/^\d+$/.test(id) || Number(id) < 1) fail(where + ": ungültige MODEL-Kennung.");
        inModel = true;
      } else if (record === "ENDMDL") {
        if (!inModel || endedModel) fail(where + ": ENDMDL ohne eindeutiges MODEL.");
        inModel = false; endedModel = true;
      } else if (record === "END") {
        endSeen = true;
      } else if (record === "EXPDTA") {
        methods.push(line.slice(10).trim());
      } else if (record === "ATOM" || record === "HETATM") {
        if (endSeen || (modelCount && !inModel)) fail(where + ": Atom außerhalb des einzigen Modells.");
        if (line.length < 54) fail(where + ": unvollständiger Koordinatensatz.");
        const resi = residueNumber(line.slice(22, 26), where), icode = line.slice(26, 27).trim();
        if (icode && !/^[A-Za-z0-9]$/.test(icode)) fail(where + ": nicht unterstützter Insertionscode.");
        const atom = line.slice(12, 16).trim(), resn = line.slice(17, 20).trim();
        if (!atom || !resn) fail(where + ": Atom- oder Restname fehlt.");
        atoms.push({ record, atom, resn, chain: line.slice(21, 22).trim(), resi, icode,
          alt: line.slice(16, 17).trim(), elem: line.slice(76, 78).trim(),
          x: numeric(line.slice(30, 38), where + " / x"),
          y: numeric(line.slice(38, 46), where + " / y"),
          z: numeric(line.slice(46, 54), where + " / z") });
      }
    }
    if (modelCount && (inModel || !endedModel)) fail("Das PDB-MODEL ist nicht mit ENDMDL abgeschlossen.");
    return { atoms, method: methods.filter(Boolean).join(" ") || "unbekannt", warnings: [] };
  }

  // Tokenizer for CIF data files: quoted values, comments, and semicolon text
  // fields are recognized. No regex-only interpretation of atom-site loops.
  function* cifTokens(source) {
    const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    let i = 0;
    while (i < text.length) {
      if (/\s/.test(text[i])) { i++; continue; }
      if (text[i] === "#") { while (i < text.length && text[i] !== "\n") i++; continue; }
      if (text[i] === ";" && (i === 0 || text[i - 1] === "\n")) {
        const start = ++i, closing = text.indexOf("\n;", start);
        if (closing < 0) fail("Nicht abgeschlossenes CIF-Textfeld.");
        const lineEnd = text.indexOf("\n", closing + 2);
        const tail = text.slice(closing + 2, lineEnd < 0 ? text.length : lineEnd).trim();
        if (tail && !tail.startsWith("#")) fail("Nicht unterstützter Text hinter einem CIF-Textabschluss.");
        yield { value: text.slice(start, closing), quoted: true };
        i = lineEnd < 0 ? text.length : lineEnd + 1; continue;
      }
      if (text[i] === "'" || text[i] === '"') {
        const quote = text[i++], start = i;
        while (i < text.length && !(text[i] === quote && (i + 1 === text.length || /\s/.test(text[i + 1])))) i++;
        if (i >= text.length) fail("Nicht abgeschlossener zitierter CIF-Wert.");
        yield { value: text.slice(start, i), quoted: true }; i++; continue;
      }
      const start = i;
      while (i < text.length && !/\s/.test(text[i])) i++;
      yield { value: text.slice(start, i), quoted: false };
    }
  }
  function readCIF(text) {
    const tokens = cifTokens(text), atoms = [], methods = [], models = new Set();
    let look = tokens.next(), blocks = 0, atomLoops = 0;
    const peek = () => look.done ? null : look.value;
    const take = () => { const result = peek(); look = tokens.next(); return result; };
    const control = token => token && !token.quoted && (/^_/.test(token.value)
      || /^(?:loop_|stop_|global_|save_.*|data_.*)$/i.test(token.value));
    function atomLoop(headers, row) {
      const values = Object.create(null);
      headers.forEach((name, i) => { values[name.slice(11)] = row[i]; });
      const select = (author, label) => Object.prototype.hasOwnProperty.call(values, author) ? values[author] : values[label];
      const record = String(values.group_pdb || "").toUpperCase();
      if (record !== "ATOM" && record !== "HETATM") fail("CIF: atom_site.group_PDB muss ATOM oder HETATM sein.");
      const location = "CIF-Atom " + (values.id || atoms.length + 1);
      const model = Object.prototype.hasOwnProperty.call(values, "pdbx_pdb_model_num") ? values.pdbx_pdb_model_num : "1";
      if (!/^\d+$/.test(model) || Number(model) < 1) fail(location + ": fehlende oder ungültige Modellnummer.");
      models.add(model.replace(/^0+(?=\d)/, ""));
      if (models.size > 1) fail("Mehrere CIF-Modelle werden noch nicht unterstützt. Bitte genau ein Modell verwenden.");
      const insertion = values.pdbx_pdb_ins_code;
      if (!missing(insertion)) fail("CIF mit Insertionscodes wird in dieser Version nicht unterstützt, weil der verwendete Parser diese Kennungen nicht sicher erhält. Bitte eine geeignete PDB-Datei verwenden.");
      const chain = select("auth_asym_id", "label_asym_id"), atom = select("auth_atom_id", "label_atom_id"),
        resn = select("auth_comp_id", "label_comp_id"), number = select("auth_seq_id", "label_seq_id");
      if (missing(atom) || missing(resn) || missing(chain)) fail(location + ": Atom-, Rest- oder Kettenkennung fehlt.");
      if (missing(values.type_symbol)) fail(location + ": Elementsymbol fehlt.");
      // Non-polymers may lack label_seq_id. They still need coordinates but
      // are not usable as protein residues. Numeric author IDs are preserved.
      const resi = missing(number) && record === "HETATM" ? null : residueNumber(number, location);
      const alt = values.label_alt_id;
      atoms.push({ record, atom, resn, chain, resi, icode: "", alt: missing(alt) ? "" : alt,
        elem: values.type_symbol, x: numeric(values.cartn_x, location + " / x"),
        y: numeric(values.cartn_y, location + " / y"), z: numeric(values.cartn_z, location + " / z") });
    }
    while (peek()) {
      const token = take(), word = token.value.toLowerCase();
      if (!token.quoted && word.startsWith("data_")) {
        if (++blocks > 1) fail("Mehrere CIF-Datenblöcke werden in dieser Version nicht unterstützt.");
      } else if (!token.quoted && (word.startsWith("save_") || word === "global_")) {
        fail("CIF-Saveframes und globale Datenblöcke werden hier nicht unterstützt.");
      } else if (!token.quoted && word === "loop_") {
        const headers = [];
        while (peek() && !peek().quoted && peek().value.startsWith("_")) headers.push(take().value.toLowerCase());
        if (!headers.length || new Set(headers).size !== headers.length) fail("CIF-Schleife ohne eindeutige Feldnamen.");
        const isAtoms = headers.some(name => name.startsWith("_atom_site."));
        if (isAtoms && (!headers.every(name => name.startsWith("_atom_site.")) || ++atomLoops > 1)) {
          fail("Mehrere oder gemischte atom_site-Schleifen werden hier nicht unterstützt.");
        }
        let rows = 0;
        while (peek() && !control(peek())) {
          const row = [];
          for (let i = 0; i < headers.length; i++) {
            if (!peek() || control(peek())) fail("Unvollständige CIF-Schleifenzeile.");
            row.push(take().value);
          }
          rows++;
          if (isAtoms) atomLoop(headers, row);
          const methodIndex = headers.indexOf("_exptl.method");
          if (methodIndex >= 0 && !missing(row[methodIndex])) methods.push(row[methodIndex]);
        }
        if (isAtoms && !rows) fail("Die CIF-Atomliste ist leer.");
      } else if (!token.quoted && word.startsWith("_")) {
        if (!peek() || control(peek())) fail("CIF-Feld ohne Wert: " + token.value);
        const value = take().value;
        if (word.startsWith("_atom_site.")) fail("Einzelne atom_site-Felder außerhalb einer Schleife werden hier nicht unterstützt.");
        if (word === "_exptl.method" && !missing(value)) methods.push(value);
      } else if (!token.quoted && word === "stop_") {
        // Explicit loop terminator, permitted by CIF syntax.
      } else fail("Unerwarteter CIF-Inhalt außerhalb eines Feldes oder einer Schleife.");
    }
    if (blocks !== 1 || atomLoops !== 1) fail("CIF benötigt genau einen Datenblock mit einer atom_site-Schleife.");
    return { atoms, method: [...new Set(methods)].join("; ") || "unbekannt", warnings: [] };
  }

  function buildChains(raw, parsed, format) {
    const groups = new Map(), warnings = new Set(raw.warnings);
    for (let index = 0; index < raw.atoms.length; index++) {
      const atom = raw.atoms[index];
      if (atom.resi === null) continue; // HETATM with no polymer residue ID.
      const key = keyOf(atom.chain, atom.resi, atom.icode);
      if (!groups.has(key)) groups.set(key, { key, id: atom.chain, resi: atom.resi, icode: atom.icode,
        names: new Set(), records: new Set(), atoms: [], atomKeys: new Set() });
      const group = groups.get(key), atomKey = JSON.stringify([atom.atom, atom.alt]);
      if (group.atomKeys.has(atomKey)) fail("Doppeltes Atom „" + atom.atom + "“ in Kette „" + (atom.chain || "ohne Kennung")
        + "“, Rest " + atom.resi + atom.icode + " ohne eindeutige Alternativlage. Die Datei ist nicht eindeutig prüfbar.");
      group.atomKeys.add(atomKey); group.names.add(atom.resn); group.records.add(atom.record); group.atoms.push(atom);
    }
    const validElement = (a, symbol) => !a.elem || a.elem.toUpperCase() === symbol;
    const has = (g, name, element) => g.atoms.some(a => a.atom === name && validElement(a, element));
    const hasBackboneAtom = g => has(g, "N", "N") || has(g, "CA", "C") || has(g, "C", "C") || has(g, "O", "O");
    const fullBackbone = g => has(g, "N", "N") && has(g, "CA", "C") && has(g, "C", "C");
    const anchors = new Set();
    for (const group of groups.values()) {
      if (group.records.has("ATOM") && [...group.names].some(n => AA[n] || MODIFIED.has(n)) && hasBackboneAtom(group)) anchors.add(group.id);
    }
    if (!anchors.size) fail("Keine belegten Protein-/Peptidreste mit Backbone-Atomen gefunden. Wasser, Nukleinsäuren und reine Ligandendateien sind keine Proteinimporte; HETATM-only Polymere werden hier noch nicht unterstützt.");
    const visible = new Set(parsed.map(a => keyOf(String(a.chain == null ? "" : a.chain).trim(), a.resi, String(a.icode || "").trim())));
    const chains = new Map();
    let represented = 0, withoutCA = 0, traceOnly = 0, hasOtherAlt = false;
    for (const group of groups.values()) {
      if (!anchors.has(group.id)) continue;
      if (!chains.has(group.id)) chains.set(group.id, { id: group.id, sequence: "", residues: [], canonical: true });
      const chain = chains.get(group.id), names = [...group.names];
      if (names.every(n => NONPROTEIN.has(n))) {
        if (group.records.has("ATOM")) {
          chain.canonical = false;
          warnings.add("Kette „" + (group.id || "ohne Kennung") + "“ enthält zusätzlich Nichtprotein-Polymerreste; keine vollständige Sequenzidentität bestätigt.");
        }
        continue;
      }
      const eligible = group.records.has("ATOM") || names.some(n => AA[n] || MODIFIED.has(n)) && hasBackboneAtom(group) || fullBackbone(group);
      if (!eligible) continue; // Water/ions/non-peptide ligands do not enter a protein sequence.
      const canonical = names.length === 1 && !!AA[names[0]] && !group.records.has("HETATM");
      const letter = canonical ? AA[names[0]] : "X";
      chain.residues.push({ resn: names.join("/"), resi: group.resi, icode: group.icode, letter });
      chain.sequence += letter;
      if (!canonical) {
        chain.canonical = false;
        warnings.add("Unbekannte, modifizierte oder nicht eindeutig als Polymer zugeordnete Reste bleiben als X erhalten; keine exakte kanonische Sequenzidentität bestätigt.");
      }
      if (!visible.has(group.key)) {
        chain.canonical = false;
        warnings.add("Mindestens ein Proteinrest wird von der Parserauswahl nicht dargestellt; die Sequenzzuordnung bleibt eingeschränkt.");
      } else represented++;
      if (!has(group, "CA", "C")) withoutCA++;
      if (has(group, "CA", "C") && !has(group, "N", "N") && !has(group, "C", "C")) traceOnly++;
      if (group.atoms.some(a => a.alt && a.alt !== "A")) hasOtherAlt = true;
    }
    const result = [...chains.values()].filter(chain => chain.residues.length);
    if (!result.length || !represented) fail("Der Parser liefert keine darstellbaren Protein-/Peptidreste.");
    if (withoutCA) warnings.add(withoutCA + " Proteinrest(e) ohne Cα-Atom wurden in der Restfolge erhalten; das Atommodell ist unvollständig.");
    if (traceOnly) warnings.add(traceOnly + " Rest(e) enthalten Cα ohne N/C-Backbone; möglicherweise ein vereinfachtes Cα-Modell.");
    if (hasOtherAlt) warnings.add(format === "pdb"
      ? "PDB-Alternativlagen: Der Parser verwendet A und nicht alternativ bezeichnete Atome; die Restzählung verdoppelt keine Konformere."
      : "CIF-Alternativlagen werden vom verwendeten Parser gemeinsam geladen; Konformere werden in der Restzählung nicht verdoppelt.");
    if (result.length > 1) warnings.add(result.length + " Proteinketten werden getrennt geprüft und nicht zu einer Sequenz verbunden.");
    return { chains: result, warnings: [...warnings] };
  }

  function inspectStructureText(text, format) {
    if (typeof text !== "string") fail("Es wird Strukturtext erwartet.");
    checkSize(text);
    const normalized = String(format || "").toLowerCase();
    if (!["pdb", "cif", "mmcif"].includes(normalized)) fail("Unterstützt werden PDB und der dokumentierte einmodellige mmCIF-Umfang.");
    const actualFormat = normalized === "pdb" ? "pdb" : "cif";
    const raw = actualFormat === "pdb" ? readPDB(text) : readCIF(text);
    if (!raw.atoms.length) fail("Die Datei enthält keine Atomkoordinaten.");
    if (typeof $3Dmol === "undefined" || typeof $3Dmol.GLModel !== "function") fail("Die 3Dmol-Bibliothek ist noch nicht verfügbar.");
    let parsed;
    try {
      const model = new $3Dmol.GLModel(0, {});
      model.addMolData(text, actualFormat, { multimodel: false, doAssembly: false, keepH: false, altLoc: "A" });
      if (typeof model.getNumFrames === "function" && model.getNumFrames() > 1) fail("Mehrere Parsermodelle werden nicht unterstützt.");
      parsed = model.selectedAtoms({});
    } catch (error) {
      if (error && String(error.message).startsWith("Strukturimport:")) throw error;
      fail("Die Atomdaten konnten vom Strukturparser nicht gelesen werden.");
    }
    if (!Array.isArray(parsed) || !parsed.length) fail("Der Strukturparser liefert keine Atome.");
    if (parsed.some(a => ![a.x, a.y, a.z].every(Number.isFinite))) fail("Der Strukturparser liefert ungültige Koordinaten.");
    const result = buildChains(raw, parsed, actualFormat);
    return { atomCount: parsed.length, format: actualFormat, chains: result.chains,
      warnings: result.warnings, method: raw.method };
  }
  globalThis.inspectStructureText = inspectStructureText;
})();
