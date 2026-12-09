const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');

// ---------- Schéma Protobuf ----------
const root = protobuf.loadSync('employee.proto');
const EmployeeList = root.lookupType('Employees');

// ---------- Données ----------
const jsonObject = {
  employee: [
    { id: 1, name: 'Ali',   salary: 9000 },
    { id: 2, name: 'Kamal', salary: 22000 },
    { id: 3, name: 'Amal',  salary: 23000 }
  ]
};

const xmlOptions = { compact: true, ignoreComment: true, spaces: 0 };

// ---------- Fonctions d'encodage / décodage ----------
const jsonEncode = (obj) => JSON.stringify(obj);
const jsonDecode = (str) => JSON.parse(str);

const xmlEncode = (obj) =>
  "<root>\n" + convert.json2xml(obj, xmlOptions) + "\n</root>";
const xmlDecode = (str) => JSON.parse(convert.xml2json(str, { compact: true }));

const protoEncode = (obj) => {
  const err = EmployeeList.verify(obj);
  if (err) throw Error(err);
  return EmployeeList.encode(EmployeeList.create(obj)).finish();
};
const protoDecode = (buf) => EmployeeList.toObject(EmployeeList.decode(buf));

// ---------- Encodage + écriture des fichiers ----------
const jsonData = jsonEncode(jsonObject);
const xmlData = xmlEncode(jsonObject);
const buffer = protoEncode(jsonObject);

fs.writeFileSync('data.json', jsonData);
fs.writeFileSync('data.xml', xmlData);
fs.writeFileSync('data.bin', buffer);

// ---------- Tailles ----------
console.log('=== Tailles ===');
console.log(`data.json : ${fs.statSync('data.json').size} octets`);
console.log(`data.xml  : ${fs.statSync('data.xml').size} octets`);
console.log(`data.bin  : ${fs.statSync('data.bin').size} octets`);

// ---------- Vérification de symétrie ----------
console.log('\n=== Décodage (vérification) ===');
console.log('JSON     :', JSON.stringify(jsonDecode(jsonData)));
console.log('Protobuf :', JSON.stringify(protoDecode(buffer)));
console.log('XML      :', JSON.stringify(xmlDecode(xmlData)), '(valeurs en _text, types perdus)');

// ---------- Benchmark ----------
function bench(label, fn, iterations = 100000) {
  for (let i = 0; i < 1000; i++) fn(); // échauffement (JIT)
  const start = process.hrtime.bigint();
  for (let i = 0; i < iterations; i++) fn();
  const totalMs = Number(process.hrtime.bigint() - start) / 1e6;
  console.log(`${label.padEnd(16)}: ${(totalMs / iterations * 1000).toFixed(2)} µs/op`);
}

console.log('\n=== Temps moyen par opération ===');
bench('JSON encode',     () => jsonEncode(jsonObject));
bench('JSON decode',     () => jsonDecode(jsonData));
bench('XML encode',      () => xmlEncode(jsonObject), 10000);
bench('XML decode',      () => xmlDecode(xmlData), 10000);
bench('Protobuf encode', () => protoEncode(jsonObject));
bench('Protobuf decode', () => protoDecode(buffer));