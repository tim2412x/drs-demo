// The first four external phases support enquiry, planning, quotation and order.
export const projectTypes = {
  cabinet: { name: 'Elektronik und Schaltschrankbau', workflow: 'machine', area: 'cabinet', phases: ['Schaltplan erstellen', 'Material disponieren', 'Schaltschrank bauen und prüfen', 'Elektrische Abnahme'] },
  plc: { name: 'SPS', workflow: 'software', area: 'plc', phases: ['Signalliste abstimmen', 'SPS programmieren', 'Steuerung simulieren', 'Inbetriebnahme und Abnahme'] },
  code: { name: 'Hochsprachen-Software', workflow: 'software', area: 'software', phases: ['Softwarearchitektur', 'Implementierung', 'Integrationstest', 'Release und Übergabe'] },
  service: { name: 'Kurzer externer Auftrag', workflow: 'service' },
  internal: { name: 'Internes Projekt', workflow: 'internal' },
  contract: { name: 'Lohnfertigung', workflow: 'machine', area: 'mechanics', phases: ['Fertigungszeichnung prüfen', 'Material bereitstellen', 'Teile fertigen', 'Maßprüfung und Lieferung'] },
  mechanics: { name: 'Mechanik', workflow: 'machine', area: 'mechanics', phases: ['Mechanische Konstruktion', 'Teile beschaffen', 'Mechanische Montage', 'Funktionsprüfung und Übergabe'] },
  custom: { name: 'Individuell', workflow: 'machine' },
};

export function kindOf(p) {
  return p.kind || ({ sps: 'plc', code: 'code' }[p.id]) || ({ internal: 'internal', service: 'service', software: 'code' }[p.workflow]) || 'custom';
}

export function deliveryPhases(p) {
  return p.customPhases || projectTypes[kindOf(p)].phases;
}
