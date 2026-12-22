// De onderdelen van Botto die je verbetert, en het gedrag dat je instelt.

export const DELEN = {
  kern: ['Kern', '12% meer schade per niveau.', ['hout', 'ijzer', 'glas', 'schaduwsteen', 'kristal']],
  armen: ['Armen', 'Schiet 8% sneller per niveau.', ['steen', 'ijzer', 'zijde', 'glas', 'kristal']],
  pantser: [
    'Pantser',
    '25% meer leven per niveau en hij staat sneller weer op.',
    ['steen', 'ijzer', 'ijzer', 'schaduwsteen', 'kristal'],
  ],
  antenne: [
    'Antenne',
    'Jij doet 3% meer schade op de vijand waar Botto op schiet, per niveau.',
    ['zijde', 'glas', 'glas', 'schaduwsteen', 'kristal'],
  ],
};
export const GEDRAG = {
  houding: [
    ['aanval', 'Aanvallend', 'Schiet zo vaak hij kan.'],
    ['bescherm', 'Beschermend', 'Pakt wie het dichtst bij jou staat.'],
    ['rustig', 'Afwachtend', 'Schiet alleen op wat jij aanvalt.'],
  ],
  doel: [
    ['mijn', 'Mijn doelwit', ''],
    ['zwak', 'De zwakste eerst', ''],
    ['schut', 'Schutters eerst', ''],
    ['sterk', 'De sterkste eerst', ''],
  ],
  kracht: [
    ['altijd', 'Krachten meteen', ''],
    ['baas', 'Alleen bij bazen en groepen', ''],
    ['nooit', 'Krachten bewaren', ''],
  ],
};
