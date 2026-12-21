/**
 * Traducción al español de los nombres del catálogo de aperturas (dataset CC0 de Lichess, en inglés).
 *
 * El catálogo tiene unos 3.900 nombres armados con piezas que se repiten («Poisoned Pawn Variation», «Old Line»,
 * «with Nf3»), así que la traducción es por partes: primero frases enteras conocidas, después la estructura
 * «<modificador> <sustantivo>» («Classical Variation» → «Variante Clásica»), con el adjetivo concordando en género
 * con el sustantivo. Los nombres propios (Najdorf, Winawer) quedan igual; los gentilicios y adjetivos comunes se
 * traducen. Lo que no se reconoce queda en inglés antes que traducido a medias.
 */

type Genero = 'm' | 'f'

/** Familias (la parte antes de «:»). Las que no están acá pasan por la traducción por partes. */
const FAMILIAS: Record<string, string> = {
  'Ruy Lopez': 'Apertura Española',
  'Giuoco Piano': 'Giuoco Piano',
  'Italian Game': 'Partida Italiana',
  'Center Game': 'Partida del Centro',
  'Center Game Accepted': 'Partida del Centro aceptada',
  'Four Knights Game': 'Partida de los Cuatro Caballos',
  'Three Knights Opening': 'Apertura de los Tres Caballos',
  'Two Knights Defense': 'Defensa de los Dos Caballos',
  'Bishop\'s Opening': 'Apertura de Alfil',
  'King\'s Knight Opening': 'Apertura del Caballo de Rey',
  'King\'s Pawn Game': 'Apertura de peón de rey',
  'King\'s Pawn Opening': 'Apertura de peón de rey',
  'Queen\'s Pawn Game': 'Apertura de peón de dama',
  'Queen\'s Pawn': 'Peón de dama',
  'Queen\'s Gambit': 'Gambito de Dama',
  'Queen\'s Gambit Accepted': 'Gambito de Dama aceptado',
  'Queen\'s Gambit Declined': 'Gambito de Dama rehusado',
  'King\'s Gambit': 'Gambito de Rey',
  'King\'s Gambit Accepted': 'Gambito de Rey aceptado',
  'King\'s Gambit Declined': 'Gambito de Rey rehusado',
  'Queen\'s Indian Defense': 'Defensa India de Dama',
  'Queen\'s Indian Accelerated': 'India de Dama acelerada',
  'Pseudo Queen\'s Indian Defense': 'Defensa seudo India de Dama',
  'King\'s Indian Defense': 'Defensa India de Rey',
  'King\'s Indian Attack': 'Ataque Indio de Rey',
  'Indian Defense': 'Defensa India',
  'East Indian Defense': 'Defensa India del Este',
  'Old Indian Defense': 'Defensa India Antigua',
  'Petrov\'s Defense': 'Defensa Petrov',
  'Anderssen\'s Opening': 'Apertura Anderssen',
  'Semi-Slav Defense': 'Defensa Semieslava',
  'Semi-Slav Defense Accepted': 'Defensa Semieslava aceptada',
  'Slav Indian': 'India Eslava',
  'Bogo-Indian Defense': 'Defensa Bogoindia',
  'Nimzo-Indian Defense': 'Defensa Nimzoindia',
  'Nimzo-Larsen Attack': 'Ataque Nimzo-Larsen',
  'Neo-Grünfeld Defense': 'Defensa Neo-Grünfeld',
  'English Orangutan': 'Orangután Inglés',
  'Lasker Simul Special': 'Especial de simultáneas de Lasker',
  'Creepy Crawly Formation': 'Formación Creepy Crawly',
  'Formation': 'Formación',
  'Hippopotamus Defense': 'Defensa Hipopótamo',
  'Kangaroo Defense': 'Defensa Canguro',
  'Rat Defense': 'Defensa Rata',
  'Lion Defense': 'Defensa León',
  'Vulture Defense': 'Defensa Buitre',
  'Lemming Defense': 'Defensa Lemming',
  'Elephant Gambit': 'Gambito Elefante',
  'Fried Fox Defense': 'Defensa Zorro Frito',
  'Paleface Attack': 'Ataque Rostro Pálido',
  'Amazon Attack': 'Ataque Amazona',
  'Sodium Attack': 'Ataque Sodio',
  'Canard Opening': 'Apertura Canard',
  'Global Opening': 'Apertura Global',
  'St. George Defense': 'Defensa San Jorge',
  'Vienna Gambit, with Max Lange Defense': 'Gambito Vienés, con la Defensa Max Lange',
  'Vienna Game': 'Partida Vienesa',
  'Scotch Game': 'Apertura Escocesa',
  'Pterodactyl Defense': 'Defensa Pterodáctilo',
  'Zaire Defense': 'Defensa Zaire',
}

/** Frases que no salen bien por partes. Valen como parte entera de una variante. */
const FRASES: Record<string, string> = {
  'Main Line': 'Línea principal',
  'Main Lines': 'Líneas principales',
  'Old Main Line': 'Línea principal antigua',
  'Modern Main Line': 'Línea principal moderna',
  'Classical Main Line': 'Línea principal clásica',
  'Poisoned Pawn Variation': 'Variante del Peón envenenado',
  'Poisoned Pawn': 'Peón envenenado',
  'Poisoned Pawn Accepted': 'Peón envenenado aceptado',
  'Poisoned Pawn Declined': 'Peón envenenado rehusado',
  'King Walk Variation': 'Variante de la caminata del rey',
  'Noah\'s Ark Trap': 'Trampa del Arca de Noé',
  'Fried Liver Attack': 'Ataque Fegatello (Fried Liver)',
  'Scholar\'s Mate': 'Mate del Pastor',
  'Fool\'s Mate': 'Mate del Loco',
  'Legal Trap': 'Trampa de Légal',
  'Early Deviations': 'Desvíos tempranos',
  'Bishop Check Line': 'Línea del jaque de alfil',
  'Double Pawn Sacrifice': 'Sacrificio de dos peones',
  'Flexible Formation': 'Formación flexible',
  'Classical Formation': 'Formación clásica',
  'Monster Declined': 'Monstruo rehusado',
  'Move Order': 'Orden de jugadas',
  'Wing Gambit': 'Gambito del Flanco',
  'Wing Gambit Deferred': 'Gambito del Flanco diferido',
  'Queen\'s Indian Formation': 'Formación India de Dama',
  'King\'s Indian Formation': 'Formación India de Rey',
  'Botvinnik System Reversed': 'Sistema Botvinnik invertido',
  'Closed Sicilian Reversed': 'Siciliana Cerrada invertida',
  'Sicilian Reversed': 'Siciliana invertida',
  'Dutch Reversed': 'Holandesa invertida',
  'Benoni Reversed': 'Benoni invertida',
  'Fianchetto Defense': 'Defensa del Fianchetto',
  'Double Fianchetto': 'Doble fianchetto',
  'Kingside Fianchetto': 'Fianchetto de rey',
  'Queenside Fianchetto': 'Fianchetto de dama',
  'Exchange Variation': 'Variante del Cambio',
  'Delayed Exchange': 'Cambio retrasado',
  'Delayed Exchange Variation': 'Variante del Cambio retrasado',
  'Ultra-Delayed Exchange Variation': 'Variante del Cambio muy retrasado',
  'Fully Accepted Variation': 'Variante totalmente aceptada',
  'Makogonov Exchange Variation': 'Variante del Cambio Makogonov',
  'Two Knights Variation': 'Variante de los Dos Caballos',
  'Three Knights Variation': 'Variante de los Tres Caballos',
  'Four Knights Variation': 'Variante de los Cuatro Caballos',
  'Two Knights Attack': 'Ataque de los Dos Caballos',
  'Three Knights': 'Tres Caballos',
  'Four Knights': 'Cuatro Caballos',
  'Two Knights': 'Dos Caballos',
  'Four Pawns Attack': 'Ataque de los Cuatro Peones',
  'Three Pawns Attack': 'Ataque de los Tres Peones',
  'Two Pawns Attack': 'Ataque de los Dos Peones',
  'Hedgehog': 'Erizo',
  'Hedgehog Defense': 'Defensa Erizo',
  'Hedgehog Variation': 'Variante Erizo',
  'Stonewall Attack': 'Ataque Stonewall',
  'Maróczy Bind': 'Bind de Maróczy',
  'Center Attack': 'Ataque Central',
  'Center Variation': 'Variante Central',
  'Center Gambit': 'Gambito del Centro',
  'Modern Bishop\'s Opening': 'Apertura de Alfil moderna',
  'Spike Variation': 'Variante Spike',
  'Bayonet Attack': 'Ataque Bayoneta',
  'Mar del Plata Variation': 'Variante Mar del Plata',
  'Anti-Marshall': 'Anti-Marshall',
  'Endgame Variation': 'Variante del final',
  'Knight Variation': 'Variante del Caballo',
  'Bishop Variation': 'Variante del Alfil',
  'Pawn Sacrifice': 'Sacrificio de peón',
  'Queen Sacrifice': 'Sacrificio de dama',
  'Piece Sacrifice': 'Sacrificio de pieza',
  'Rook Variation': 'Variante de la Torre',
  'Quiet Variation': 'Variante tranquila',
  'Wing Attack': 'Ataque por el flanco',
  'Long Variation': 'Variante larga',
  'Short Variation': 'Variante corta',
  'Retreat Variation': 'Variante de la retirada',
  'Pin Variation': 'Variante de la clavada',
  'Positional Variation': 'Variante posicional',
  'Traditional Variation': 'Variante tradicional',
  'Defensive Variation': 'Variante defensiva',
  'Quiet Line': 'Línea tranquila',
  'Edge Variation': 'Variante del borde',
  'Transfer Variation': 'Variante de traslado',
  'Rook Transfer': 'Traslado de la torre',
  'Knight Transfer': 'Traslado del caballo',
  'King\'s English Variation': 'Variante Inglesa de Rey',
  'King\'s English': 'Inglesa de Rey',
  'Neo-Catalan Declined': 'Neocatalana rehusada',
  'Hunt Variation': 'Variante de la cacería',
  'Check Variation': 'Variante del jaque',
  'Pin Defense': 'Defensa de la clavada',
  'Wayward Queen Attack': 'Ataque de la dama errante',
  'Pawn Storm Variation': 'Variante de la avalancha de peones',
  'Pawn Sacrifice Line': 'Línea del sacrificio de peón',
  'Pawn Return Variation': 'Variante de la devolución del peón',
  'Pawn Push Variation': 'Variante del avance de peón',
  'Pawn Grab Line': 'Línea de la captura del peón',
  'Pawn Center Variation': 'Variante del centro de peones',
  'Knight Sacrifice Line': 'Línea del sacrificio de caballo',
  'Bishop Sacrifice Line': 'Línea del sacrificio de alfil',
  'Retreat Line': 'Línea de la retirada',
  'Gambit Line': 'Línea del gambito',
  'King March Line': 'Línea de la marcha del rey',
  'Knight\'s Tour Variation': 'Variante del salto de caballo',
  'Queenside Storm Line': 'Línea del ataque por el flanco de dama',
  'Queen\'s Gambit Invitation': 'Invitación al Gambito de Dama',
  'Santasiere\'s Folly': 'Locura de Santasiere',
  'Accelerated Move Order': 'Orden de jugadas acelerado',
  'Kingside Move Order': 'Orden de jugadas por el flanco de rey',
  'Anti-Qxd4 Move Order': 'Orden de jugadas anti-Dxd4',
  'Anti-Qxd4 Move Order Accepted': 'Orden de jugadas anti-Dxd4 aceptado',
  'Queen Pterodactyl': 'Pterodáctilo de dama',
  'King Pterodactyl': 'Pterodáctilo de rey',
  'Queen Pteranodon': 'Pteranodon de dama',
  'Queen Benoni Pterodactyl': 'Pterodáctilo Benoni de dama',
  'Paulsen Attack Variation': 'Variante del Ataque Paulsen',
  'Bradford Attack Variation': 'Variante del Ataque Bradford',
  'Brooklyn Retreat Defense': 'Defensa de la retirada Brooklyn',
  'Anti-Fried Liver Defense': 'Defensa anti-Fried Liver',
  'Kling and Horwitz Counterattack': 'Contraataque Kling y Horwitz',
  'King David\'s Opening': 'Apertura del rey David',
  'King\'s Head Opening': 'Apertura Cabeza de Rey',
  'Prickly Pawn Pass System': 'Sistema Prickly Pawn Pass',
  'Double-Dutch Gambit': 'Gambito Doble Holandés',
  'Italian Four Knights Variation': 'Variante Italiana de los Cuatro Caballos',
  'Sicilian Two Knights': 'Siciliana de los Dos Caballos',
  'Anti-Queen\'s Indian System': 'Sistema anti-India de Dama',
  'Queenside Fianchetto Variation': 'Variante del fianchetto de dama',
  'Queen Fianchetto Variation': 'Variante del fianchetto de dama',
  'Queenside Defense': 'Defensa del flanco de dama',
  'Declined Variation': 'Variante rehusada',
  '.. a6 Sideline': 'Desvío con ...a6',
  'French Connection': 'Conexión Francesa',
  'Pirc Connection': 'Conexión Pirc',
  'Rare Defenses': 'Defensas raras',
  'Accelerated Dragon': 'Dragón Acelerado',
  'Hyperaccelerated Dragon': 'Dragón Hiperacelerado',
  'Hyperaccelerated Pterodactyl': 'Pterodáctilo Hiperacelerado',
  'Acton Extension': 'Extensión Acton',
  'Battery Variation': 'Variante de la batería',
  'Big Clamp Formation': 'Formación de la gran tenaza',
  'Blockade Line': 'Línea del bloqueo',
  'Bouncing Bishop Variation': 'Variante del alfil saltarín',
  'Chinese Dragon': 'Dragón Chino',
  'Correspondence Refutation': 'Refutación por correspondencia',
  'Drunken Cavalry Variation': 'Variante de la caballería borracha',
  'Drunken Knight Variation': 'Variante del caballo borracho',
  'Endgame Offer': 'Oferta de final',
  'Extended Bishop Swap': 'Cambio de alfiles extendido',
  'Flank Variation': 'Variante del flanco',
  'Forcing Line': 'Línea forzada',
  'Full Symmetry': 'Simetría total',
  'Full Symmetry Line': 'Línea de simetría total',
  'Immediate Fianchetto': 'Fianchetto inmediato',
  'Lesser Simagin (Spassky)': 'Simagin menor (Spassky)',
  'Outflank Variation': 'Variante del desborde',
  'Push Variation': 'Variante del avance',
  'Rooks Swap Line': 'Línea del cambio de torres',
  'Small Center Defense': 'Defensa del pequeño centro',
  'Beginner Trap': 'Trampa del principiante',
  'Holding Center Variation': 'Variante del centro sostenido',
  'Deferred Variation': 'Variante diferida',
  'Deferred Fianchetto': 'Fianchetto diferido',
}

/** Sustantivos que cierran una parte («… Variation»), con su traducción y género. */
const NUCLEOS: Record<string, [string, Genero]> = {
  Variation: ['Variante', 'f'],
  Variations: ['Variantes', 'f'],
  Attack: ['Ataque', 'm'],
  Gambit: ['Gambito', 'm'],
  Defense: ['Defensa', 'f'],
  Line: ['Línea', 'f'],
  System: ['Sistema', 'm'],
  Countergambit: ['Contragambito', 'm'],
  Counterattack: ['Contraataque', 'm'],
  Formation: ['Formación', 'f'],
  Trap: ['Trampa', 'f'],
  Opening: ['Apertura', 'f'],
  Game: ['Partida', 'f'],
  Sacrifice: ['Sacrificio', 'm'],
  Invitation: ['Invitación', 'f'],
  Hybrid: ['Híbrido', 'm'],
  Transfer: ['Traslado', 'm'],
  Mate: ['Mate', 'm'],
  Bind: ['Bind', 'm'],
  Indian: ['India', 'f'],
}

/** Participios y adjetivos que van al final de una parte («… Gambit Accepted»), en masculino y femenino. */
const SUFIJOS: Record<string, [string, string]> = {
  Accepted: ['aceptado', 'aceptada'],
  Declined: ['rehusado', 'rehusada'],
  Deferred: ['diferido', 'diferida'],
  Reversed: ['invertido', 'invertida'],
  Refuted: ['refutado', 'refutada'],
}

/** Adjetivos y gentilicios: [masculino, femenino]. Van después de los nombres propios. */
const ADJETIVOS: Record<string, [string, string]> = {
  Classical: ['Clásico', 'Clásica'],
  'Semi-Classical': ['Semiclásico', 'Semiclásica'],
  Modern: ['Moderno', 'Moderna'],
  'Neo-Modern': ['Neomoderno', 'Neomoderna'],
  'Hypermodern': ['Hipermoderno', 'Hipermoderna'],
  Old: ['Antiguo', 'Antigua'],
  New: ['Nuevo', 'Nueva'],
  Closed: ['Cerrado', 'Cerrada'],
  Open: ['Abierto', 'Abierta'],
  'Semi-Open': ['Semiabierto', 'Semiabierta'],
  Normal: ['Normal', 'Normal'],
  Main: ['principal', 'principal'],
  Symmetrical: ['Simétrico', 'Simétrica'],
  Accelerated: ['Acelerado', 'Acelerada'],
  Hyperaccelerated: ['Hiperacelerado', 'Hiperacelerada'],
  Delayed: ['retrasado', 'retrasada'],
  'Ultra-Delayed': ['muy retrasado', 'muy retrasada'],
  Advance: ['del Avance', 'del Avance'],
  Exchange: ['del Cambio', 'del Cambio'],
  Fianchetto: ['del Fianchetto', 'del Fianchetto'],
  Central: ['Central', 'Central'],
  Center: ['Central', 'Central'],
  Rare: ['raro', 'rara'],
  Transpositional: ['de transposición', 'de transposición'],
  Orthodox: ['Ortodoxo', 'Ortodoxa'],
  Quiet: ['Tranquilo', 'Tranquila'],
  Positional: ['Posicional', 'Posicional'],
  Traditional: ['Tradicional', 'Tradicional'],
  Defensive: ['Defensivo', 'Defensiva'],
  Double: ['Doble', 'Doble'],
  Early: ['temprano', 'temprana'],
  Long: ['Largo', 'Larga'],
  Short: ['Corto', 'Corta'],
  Full: ['Completo', 'Completa'],
  Flexible: ['Flexible', 'Flexible'],
  Western: ['Occidental', 'Occidental'],
  Eastern: ['Oriental', 'Oriental'],
  Wing: ['del Flanco', 'del Flanco'],
  Pseudo: ['seudo', 'seudo'],
  Knight: ['del Caballo', 'del Caballo'],
  Bishop: ['del Alfil', 'del Alfil'],
  Rook: ['de la Torre', 'de la Torre'],
  Endgame: ['del final', 'del final'],
  // Gentilicios.
  English: ['Inglés', 'Inglesa'],
  French: ['Francés', 'Francesa'],
  Spanish: ['Español', 'Española'],
  Italian: ['Italiano', 'Italiana'],
  Sicilian: ['Siciliano', 'Siciliana'],
  Scotch: ['Escocés', 'Escocesa'],
  Dutch: ['Holandés', 'Holandesa'],
  Russian: ['Ruso', 'Rusa'],
  Yugoslav: ['Yugoslavo', 'Yugoslava'],
  Hungarian: ['Húngaro', 'Húngara'],
  Polish: ['Polaco', 'Polaca'],
  Czech: ['Checo', 'Checa'],
  Austrian: ['Austríaco', 'Austríaca'],
  Danish: ['Danés', 'Danesa'],
  Norwegian: ['Noruego', 'Noruega'],
  Swedish: ['Sueco', 'Sueca'],
  Swiss: ['Suizo', 'Suiza'],
  German: ['Alemán', 'Alemana'],
  Portuguese: ['Portugués', 'Portuguesa'],
  Mexican: ['Mexicano', 'Mexicana'],
  Australian: ['Australiano', 'Australiana'],
  Basque: ['Vasco', 'Vasca'],
  Irish: ['Irlandés', 'Irlandesa'],
  Latvian: ['Letón', 'Letona'],
  Baltic: ['Báltico', 'Báltica'],
  Siberian: ['Siberiano', 'Siberiana'],
  Catalan: ['Catalán', 'Catalana'],
  Slav: ['Eslavo', 'Eslava'],
  'Semi-Slav': ['Semieslavo', 'Semieslava'],
  Indian: ['Indio', 'India'],
  'Anglo-Indian': ['Angloindio', 'Angloindia'],
  'Anglo-Slav': ['Angloeslavo', 'Angloeslava'],
  'Anglo-Dutch': ['Angloholandés', 'Angloholandesa'],
  'Anglo-Scandinavian': ['Angloescandinavo', 'Angloescandinava'],
  Scandinavian: ['Escandinavo', 'Escandinava'],
  Venetian: ['Veneciano', 'Veneciana'],
  Berlin: ['Berlinés', 'Berlinesa'],
  Vienna: ['Vienés', 'Vienesa'],
  'Neo-Catalan': ['Neocatalán', 'Neocatalana'],
  'Neo-Classical': ['Neoclásico', 'Neoclásica'],
  'Anti-Classical': ['Anticlásico', 'Anticlásica'],
  'Anti-Modern': ['Antimoderno', 'Antimoderna'],
  Kingside: ['del flanco de rey', 'del flanco de rey'],
  'London': ['Londres', 'Londres'],
  'Sharp': ['Agudo', 'Aguda'],
  'Improved': ['Mejorado', 'Mejorada'],
  'Dynamic': ['Dinámico', 'Dinámica'],
  'Fluid': ['Fluido', 'Fluida'],
  'Forgotten': ['Olvidado', 'Olvidada'],
  'Slow': ['Lento', 'Lenta'],
  'Primitive': ['Primitivo', 'Primitiva'],
  'Compromised': ['Comprometido', 'Comprometida'],
  'Ukrainian': ['Ucraniano', 'Ucraniana'],
  'Chinese': ['Chino', 'China'],
  'Finnish': ['Finlandés', 'Finlandesa'],
  'Armenian': ['Armenio', 'Armenia'],
  'Romanian': ['Rumano', 'Rumana'],
  'Argentine': ['Argentino', 'Argentina'],
  'Bulgarian': ['Búlgaro', 'Búlgara'],
  'Icelandic': ['Islandés', 'Islandesa'],
  'Neo-Orthodox': ['Neoortodoxo', 'Neoortodoxa'],
  'Ultra-Symmetrical': ['Ultrasimétrico', 'Ultrasimétrica'],
  'Symmetric': ['Simétrico', 'Simétrica'],
  'Pseudo-Spanish': ['Seudoespañol', 'Seudoespañola'],
  'Pseudo-Austrian': ['Seudoaustríaco', 'Seudoaustríaca'],
  'Pseudo-Scandinavian': ['Seudoescandinavo', 'Seudoescandinava'],
  'Wild': ['Salvaje', 'Salvaje'],
  'Immediate': ['Inmediato', 'Inmediata'],
  'Lesser': ['Menor', 'Menor'],
  'Inverted': ['Invertido', 'Invertida'],
  'Second': ['Segundo', 'Segunda'],
  'Shy': ['Tímido', 'Tímida'],
  'Mediterranean': ['Mediterráneo', 'Mediterránea'],
  'Arctic': ['Ártico', 'Ártica'],
  'Greek': ['Griego', 'Griega'],
  'Japanese': ['Japonés', 'Japonesa'],
  'Belgian': ['Belga', 'Belga'],
  'Brazilian': ['Brasileño', 'Brasileña'],
  'Canadian': ['Canadiense', 'Canadiense'],
  'American': ['Americano', 'Americana'],
  Queenside: ['del flanco de dama', 'del flanco de dama'],
}

/** Nombres que se traducen pero van en el lugar de un nombre propio (antes de los adjetivos). */
const NOMBRES: Record<string, string> = {
  Moscow: 'Moscú',
  Venice: 'Venecia',
  Paris: 'París',
  Warsaw: 'Varsovia',
  Prague: 'Praga',
  Copenhagen: 'Copenhague',
  Stockholm: 'Estocolmo',
  Lisbon: 'Lisboa',
  Brussels: 'Bruselas',
  Cologne: 'Colonia',
  Belgrade: 'Belgrado',
  Edinburgh: 'Edimburgo',
  Frankfurt: 'Fráncfort',
  Meran: 'Merano',
  'Semi-Meran': 'Semi-Merano',
  Leningrad: 'Leningrado',
  Petersburg: 'San Petersburgo',
  Zurich: 'Zúrich',
  Brooklyn: 'Brooklyn',
  Dragon: 'Dragón',
  Hedgehog: 'Erizo',
  Elephant: 'Elefante',
  Monster: 'Monstruo',
  Rat: 'Rata',
  Lion: 'León',
}

/** Grupos de palabras que funcionan como un solo adjetivo. */
const ADJETIVOS_COMPUESTOS: Record<string, [string, string]> = {
  "King's Indian": ['Indio de Rey', 'India de Rey'],
  "Queen's Indian": ['Indio de Dama', 'India de Dama'],
  "King's English": ['Inglés de Rey', 'Inglesa de Rey'],
  "King's": ['de Rey', 'de Rey'],
  'St. Petersburg': ['San Petersburgo', 'San Petersburgo'],
  'St. George': ['San Jorge', 'San Jorge'],
  "Queen's": ['de Dama', 'de Dama'],
}

const NUMEROS: Record<string, string> = { Two: 'Dos', Three: 'Tres', Four: 'Cuatro', Five: 'Cinco', Six: 'Seis' }
const PARTICULAS = /^(de|del|der|den|van|von|da|du|la|le|el|y|l'\S+|d'\S+|\d+)$/
const INGLES = /\b(Variation|Attack|Gambit|Defense|Line|System|Opening|Game|Accepted|Declined|Main|Knights?|Bishop|Queen|King|Pawns?|Exchange|the|of|with|and|Old|New|Countergambit|Counterattack|Deferred|Modern|Classical|Closed|Open|Advance|Wing|Center|Trap|Formation|Reversed|Delayed|Check|Order|Hunt|Walk|Retreat|Sacrifice|Double|Quiet)\b|'s\b/
const tieneIngles = (x: string) => INGLES.test(x)

/** Sustantivos de piezas, para «Queen's Knight» → «Caballo de dama». */
const PIEZAS: Record<string, [string, Genero]> = {
  Knight: ['Caballo', 'm'], Knights: ['Caballos', 'm'],
  Bishop: ['Alfil', 'm'], Bishops: ['Alfiles', 'm'],
  Pawn: ['Peón', 'm'], Pawns: ['Peones', 'm'],
  Rook: ['Torre', 'f'], Queen: ['Dama', 'f'], King: ['Rey', 'm'],
}

const LETRAS_SAN: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' }
const ES_JUGADA = /^(\d+\.+\s?|\.{2,3})?[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?$|^O-O(-O)?[+#]?$/

/** «Nf3» → «Cf3»; deja igual lo que no es una jugada. */
function jugadaEs(t: string): string {
  return ES_JUGADA.test(t) ? t.replace(/[KQRBN](?=[a-h1-8x])/g, (l) => LETRAS_SAN[l]).replace(/=([QRBN])/, (_, l) => `=${LETRAS_SAN[l]}`) : t
}

/** «Queen's Knight» → «Caballo de dama»; undefined si no es eso. */
function frasePieza(palabras: string[]): [string, Genero] | undefined {
  if (palabras.length === 1 && PIEZAS[palabras[0]]) return PIEZAS[palabras[0]]
  if (palabras.length === 2 && /^(King|Queen)'s$/.test(palabras[0]) && PIEZAS[palabras[1]]) {
    const [p, g] = PIEZAS[palabras[1]]
    return [`${p} de ${palabras[0] === "King's" ? 'rey' : 'dama'}`, g]
  }
  return undefined
}

/**
 * Traduce el modificador de un núcleo («Classical», «Old Steinitz», «Queen's Knight») en concordancia con el género.
 * Devuelve undefined si tiene palabras comunes que no se conocen (para no dejar mezclas).
 */
function modificador(palabras: string[], g: Genero): string | undefined {
  if (!palabras.length) return ''
  const pieza = frasePieza(palabras.map((p) => p.replace(/^(Bishop|Knight|Rook)'s$/, '$1')))
  if (pieza) return `${pieza[1] === 'm' ? 'del' : 'de la'} ${pieza[0]}`
  if (NUMEROS[palabras[0]] && palabras.length === 2 && PIEZAS[palabras[1]]) {
    const plural = palabras[1].endsWith('s') ? palabras[1] : `${palabras[1]}s`
    return PIEZAS[plural] ? `de los ${NUMEROS[palabras[0]]} ${PIEZAS[plural][0]}` : undefined
  }
  const nombres: string[] = []
  const adjs: string[] = []
  for (let i = 0; i < palabras.length; i++) {
    const p = palabras[i]
    const dos = `${p} ${palabras[i + 1] ?? ''}`
    if (ADJETIVOS_COMPUESTOS[dos]) { adjs.push(ADJETIVOS_COMPUESTOS[dos][g === 'm' ? 0 : 1]); i++; continue }
    if (ADJETIVOS_COMPUESTOS[p]) { adjs.push(ADJETIVOS_COMPUESTOS[p][g === 'm' ? 0 : 1]); continue }
    const a = ADJETIVOS[p]
    if (NOMBRES[p]) nombres.push(NOMBRES[p])
    else if (a) adjs.push(a[g === 'm' ? 0 : 1])
    else if (ES_JUGADA.test(p)) nombres.push(jugadaEs(p))
    else if (PARTICULAS.test(p) || /^\.{2,3}$/.test(p)) nombres.push(p === 'and' ? 'y' : p)
    else if (/^[A-ZÀ-Ý]/.test(p) && !PALABRAS_INGLESAS.has(p)) nombres.push(p.replace(/'s?$/, ''))
    else if (ES_JUGADA.test(p)) nombres.push(jugadaEs(p))
    else return undefined
  }
  return [...nombres, ...adjs].join(' ')
}

/** Palabras comunes en inglés que, si aparecen sin traducción conocida, impiden traducir la parte. */
const PALABRAS_INGLESAS = new Set([
  'The', 'With', 'And', 'Of', 'Pawn', 'Pawns', 'Knight', 'Knights', 'Bishop', 'Bishops', 'Queen', 'King', 'Rook',
  "King's", "Queen's", "Bishop's", "Knight's", 'Check', 'Move', 'Order', 'Walk', 'Hunt', 'Fork', 'Gambit', 'Attack',
  'Defense', 'Variation', 'Line', 'Two', 'Three', 'Four', 'Kingside', 'Queenside', 'Retreat', 'Pin', 'Sacrifice',
  'Poisoned', 'Fried', 'Liver', 'Trap', 'Special', 'Deviation', 'Deviations', 'Folly', 'Connection', 'Mate',
])

/** Traduce una parte («Classical Variation», «with Nf3», «Old Line»). */
function parte(p: string, gImplicito: Genero = 'f'): string {
  const t = p.trim()
  if (FRASES[t]) return FRASES[t]
  // «with Nf3», «with ...a6»
  const con = /^with (.+)$/.exec(t)
  if (con) {
    const resto = con[1]
    if (resto.split(' ').every((x) => ES_JUGADA.test(x) || /^\.{2,3}[a-h]/.test(x))) return `con ${resto.split(' ').map(jugadaEs).join(' ')}`
    if (/^\S+ and \S+$/.test(resto) && resto.split(' and ').every((x) => ES_JUGADA.test(x))) return `con ${resto.split(' and ').map(jugadaEs).join(' y ')}`
    return `con ${parte(resto)}`
  }
  const palabras = t.split(' ')
  // Participio final: «Gambit Accepted», «Wing Gambit Deferred».
  const ultima = palabras.at(-1)!
  if (SUFIJOS[ultima] && palabras.length > 1) {
    const base = palabras.slice(0, -1)
    const nucleo = NUCLEOS[base.at(-1)!]
    const g = nucleo ? nucleo[1] : gImplicito
    const tb = parte(base.join(' '), gImplicito)
    if (tieneIngles(tb)) return t
    return `${tb} ${SUFIJOS[ultima][g === 'm' ? 0 : 1]}`
  }
  // «Reversed X» al principio.
  if (palabras[0] === 'Reversed' && palabras.length > 1) {
    const tb = parte(palabras.slice(1).join(' '), gImplicito)
    return tieneIngles(tb) ? t : `${tb} invertida`
  }
  const nucleo = NUCLEOS[ultima]
  if (nucleo && palabras.length > 1) {
    const [n, g] = nucleo
    const m = modificador(palabras.slice(0, -1), g)
    return m === undefined ? t : `${n} ${m}`
  }
  if (nucleo) return nucleo[0]
  // Sin núcleo: «Closed», «Sicilian», «Queen's Knight»: se toma como variante (femenino).
  const pieza = frasePieza(palabras)
  if (pieza) return pieza[0]
  const m = modificador(palabras, gImplicito)
  return m === undefined || m === '' ? jugadasEnTexto(t) : m
}

/** Traduce las letras de las jugadas sueltas en un texto («4. Bg5» → «4. Ag5»). */
function jugadasEnTexto(t: string): string {
  return t.replace(/\b[KQRBN][a-h]?[1-8]?x?[a-h][1-8]/g, (j) => j.replace(/^[KQRBN]/, (l) => LETRAS_SAN[l]))
}

// Se traduce cada nombre una sola vez: el buscador del Explorador lo pide para todo el catálogo en cada tecla.
const memo = new Map<string, string>()
const recordar = (clave: string, f: () => string) => memo.get(clave) ?? (memo.set(clave, f()), memo.get(clave)!)

export function familiaEnEspanol(familia: string): string {
  return recordar(`f:${familia}`, () => {
    if (FAMILIAS[familia]) return FAMILIAS[familia]
    // «Polish Opening, with d5», «London System, with Bd3»
    const [cabeza, ...resto] = familia.split(', ')
    return [FAMILIAS[cabeza] ?? parte(cabeza), ...resto.map((r) => parte(r))].join(', ')
  })
}

export function varianteEnEspanol(variante: string): string {
  return recordar(`v:${variante}`, () => variante.split(', ').map((p) => parte(p)).join(', '))
}
