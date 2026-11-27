/* ===== Mock data + format helpers — ports React src/data/{mock,types}.ts + lib/format.ts =====
   i18n keys render translated labels; raw values (names, numbers, dates) live here. */
(function (global) {
  // ---- Curated Unsplash sets por tema (IDs verificados). Pets: cães/gatos.
  //      People: tutores/equipe. Determinístico por seed. ----
  var IMG_PS = {
    pet: ['1514888286974-6c03e2ca1dba', '1552053831-71594a27632d', '1560807707-8cc77767d783', '1583337130417-3346a1be7dee', '1574158622682-e40e69881006', '1543466835-00a7907e9de1', '1511044568932-338cba0ad803', '1601758124510-52d02ddb7cbd', '1450778869180-41d0601e046e', '1453227588063-bb302b62f50b', '1561037404-61cd46aa615b', '1537151608828-ea2b11777ee8', '1518717758536-85ae29035b6d', '1592194996308-7b43878e84a6'],
    people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
  };
  function _psHash(s) { s = String(s); var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function _psUnsplash(id, w, h) { return 'https://images.unsplash.com/photo-' + id + '?w=' + w + '&h=' + h + '&fit=crop&q=70&auto=format'; }
  function productImage(seed, size) {
    size = size || 600;
    var ids = IMG_PS.pet;
    return _psUnsplash(ids[_psHash('prod-' + seed) % ids.length], size, size);
  }
  function petImage(seed, size) {
    size = size || 240;
    var ids = IMG_PS.pet;
    return _psUnsplash(ids[_psHash('pet-' + seed) % ids.length], size, size);
  }
  function tutorImage(seed, size) {
    size = size || 120;
    var ids = IMG_PS.people;
    return _psUnsplash(ids[_psHash('tutor-' + seed) % ids.length], size, size);
  }
  function serviceImage(seed, size) {
    size = size || 480;
    var ids = IMG_PS.pet;
    return _psUnsplash(ids[_psHash('svc-' + seed) % ids.length], size, Math.round(size * 0.66));
  }

  // ---- Date helpers (build records/appointments around "today") ----
  const TODAY = new Date();
  TODAY.setHours(0, 0, 0, 0);

  function dayAt(offsetDays, hour, minute) {
    minute = minute || 0;
    const d = new Date(TODAY);
    d.setDate(d.getDate() + offsetDays);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }
  function daysAgo(n) {
    const d = new Date(TODAY);
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }
  function yearsAgo(years, monthOffset) {
    monthOffset = monthOffset || 0;
    const d = new Date(TODAY);
    d.setFullYear(d.getFullYear() - years);
    d.setMonth(d.getMonth() - monthOffset);
    return d.toISOString().slice(0, 10);
  }
  function inDays(n) {
    const d = new Date(TODAY);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }

  // ---- Categories / species metadata ----
  const PRODUCT_CATEGORIES = ['racao', 'petiscos', 'higiene', 'brinquedos', 'acessorios', 'medicamentos'];
  const SPECIES = ['dog', 'cat', 'other'];
  const CATEGORY_ICONS = {
    racao: 'package',
    petiscos: 'bone',
    higiene: 'droplet',
    brinquedos: 'smile',
    acessorios: 'shopping-bag',
    medicamentos: 'syringe',
  };
  const SERVICE_ICONS = {
    droplet: 'droplet',
    bath: 'bath',
    scissors: 'scissors',
    stethoscope: 'stethoscope',
    syringe: 'syringe',
    clipboard: 'clipboard',
  };

  // ===================== PRODUCTS (~41) =====================
  const PRODUCTS = [
    // Ração (8)
    { id: 1, slug: 'racao-premium-caes-adultos-15kg', name: 'Ração Premium Cães Adultos 15kg', category: 'racao', species: 'dog', brand: 'GoldenPet', price: 189.9, priceOld: 219.9, stock: 42, reorderLevel: 10, rating: 4.8, description: 'Alimento completo e balanceado para cães adultos de porte médio e grande.', photoSeed: 'racao1', bestseller: true },
    { id: 2, slug: 'racao-filhotes-caes-10kg', name: 'Ração Filhotes Cães 10kg', category: 'racao', species: 'dog', brand: 'GoldenPet', price: 159.9, stock: 28, reorderLevel: 10, rating: 4.7, description: 'Nutrição reforçada com DHA para o desenvolvimento saudável de filhotes.', photoSeed: 'racao2' },
    { id: 3, slug: 'racao-gatos-castrados-7kg', name: 'Ração Gatos Castrados 7kg', category: 'racao', species: 'cat', brand: 'FelizCat', price: 134.9, stock: 35, reorderLevel: 8, rating: 4.6, description: 'Controle de peso e saúde urinária para gatos castrados.', photoSeed: 'racao3', bestseller: true },
    { id: 4, slug: 'racao-umida-gatos-sache-85g', name: 'Ração Úmida Gatos Sachê 85g', category: 'racao', species: 'cat', brand: 'FelizCat', price: 4.5, stock: 120, reorderLevel: 30, rating: 4.5, description: 'Sachê de carne ao molho, irresistível para gatos exigentes.', photoSeed: 'racao4' },
    { id: 5, slug: 'racao-natural-caes-graos-2kg', name: 'Ração Natural Cães Grãos 2kg', category: 'racao', species: 'dog', brand: 'NaturalDog', price: 98.9, stock: 6, reorderLevel: 8, rating: 4.9, description: 'Receita natural sem corantes e conservantes artificiais.', photoSeed: 'racao5', isNew: true },
    { id: 6, slug: 'racao-senior-caes-12kg', name: 'Ração Sênior Cães 12kg', category: 'racao', species: 'dog', brand: 'GoldenPet', price: 174.9, stock: 19, reorderLevel: 10, rating: 4.6, description: 'Formulada para cães idosos, com glucosamina para articulações.', photoSeed: 'racao6' },
    { id: 7, slug: 'racao-filhotes-gatos-3kg', name: 'Ração Filhotes Gatos 3kg', category: 'racao', species: 'cat', brand: 'FelizCat', price: 89.9, stock: 22, reorderLevel: 8, rating: 4.7, description: 'Alta energia e proteína para o crescimento de gatinhos.', photoSeed: 'racao7' },
    { id: 8, slug: 'racao-hipoalergenica-caes-3kg', name: 'Ração Hipoalergênica Cães 3kg', category: 'racao', species: 'dog', brand: 'VetLine', price: 142.9, stock: 14, reorderLevel: 6, rating: 4.8, description: 'Indicada para cães com sensibilidade alimentar e alergias.', photoSeed: 'racao8' },

    // Petiscos (7)
    { id: 9, slug: 'petisco-bifinho-carne-500g', name: 'Bifinho de Carne 500g', category: 'petiscos', species: 'dog', brand: 'SnackDog', price: 24.9, stock: 80, reorderLevel: 20, rating: 4.7, description: 'Petisco macio de carne, ideal para premiar e treinar.', photoSeed: 'petisco1', bestseller: true },
    { id: 10, slug: 'petisco-osso-defumado', name: 'Osso Defumado Natural', category: 'petiscos', species: 'dog', brand: 'SnackDog', price: 18.9, stock: 60, reorderLevel: 15, rating: 4.4, description: 'Osso natural defumado para roer e fortalecer os dentes.', photoSeed: 'petisco2' },
    { id: 11, slug: 'petisco-sache-gato-atum', name: 'Petisco Cremoso Gato Atum', category: 'petiscos', species: 'cat', brand: 'FelizCat', price: 6.9, stock: 95, reorderLevel: 25, rating: 4.8, description: 'Creme de atum em tubo, perfeito para mimar seu gato.', photoSeed: 'petisco3', isNew: true },
    { id: 12, slug: 'petisco-dental-caes', name: 'Petisco Dental Cães', category: 'petiscos', species: 'dog', brand: 'DentaPet', price: 32.9, stock: 4, reorderLevel: 10, rating: 4.6, description: 'Ajuda a reduzir o tártaro e refrescar o hálito.', photoSeed: 'petisco4' },
    { id: 13, slug: 'petisco-biscoito-natural-300g', name: 'Biscoito Natural 300g', category: 'petiscos', species: 'dog', brand: 'NaturalDog', price: 21.9, stock: 48, reorderLevel: 12, rating: 4.5, description: 'Biscoitos assados com ingredientes naturais.', photoSeed: 'petisco5' },
    { id: 14, slug: 'petisco-catnip-erva', name: 'Erva do Gato (Catnip) 30g', category: 'petiscos', species: 'cat', brand: 'FelizCat', price: 14.9, stock: 70, reorderLevel: 15, rating: 4.3, description: 'Catnip natural que estimula brincadeiras e relaxamento.', photoSeed: 'petisco6' },
    { id: 15, slug: 'petisco-sticks-frango', name: 'Sticks de Frango 200g', category: 'petiscos', species: 'dog', brand: 'SnackDog', price: 19.9, stock: 55, reorderLevel: 15, rating: 4.6, description: 'Palitos de frango desidratado, sem aditivos.', photoSeed: 'petisco7' },

    // Higiene (7)
    { id: 16, slug: 'shampoo-neutro-caes-500ml', name: 'Shampoo Neutro Cães 500ml', category: 'higiene', species: 'dog', brand: 'CleanPet', price: 29.9, stock: 40, reorderLevel: 10, rating: 4.7, description: 'Shampoo neutro para banhos frequentes, pele sensível.', photoSeed: 'higiene1' },
    { id: 17, slug: 'shampoo-gatos-200ml', name: 'Shampoo Gatos 200ml', category: 'higiene', species: 'cat', brand: 'CleanPet', price: 26.9, stock: 33, reorderLevel: 10, rating: 4.5, description: 'Fórmula suave para a pelagem delicada dos felinos.', photoSeed: 'higiene2' },
    { id: 18, slug: 'tapete-higienico-30un', name: 'Tapete Higiênico 30un', category: 'higiene', species: 'dog', brand: 'CleanPet', price: 49.9, priceOld: 59.9, stock: 25, reorderLevel: 8, rating: 4.8, description: 'Tapetes super absorventes com gel neutralizador de odores.', photoSeed: 'higiene3', bestseller: true },
    { id: 19, slug: 'areia-sanitaria-gatos-4kg', name: 'Areia Sanitária Gatos 4kg', category: 'higiene', species: 'cat', brand: 'CatSand', price: 22.9, stock: 9, reorderLevel: 12, rating: 4.6, description: 'Areia aglomerante com alto controle de odor.', photoSeed: 'higiene4' },
    { id: 20, slug: 'escova-dental-pet', name: 'Escova Dental Pet', category: 'higiene', species: 'all', brand: 'DentaPet', price: 15.9, stock: 50, reorderLevel: 12, rating: 4.2, description: 'Escova dupla face para a higiene bucal de cães e gatos.', photoSeed: 'higiene5' },
    { id: 21, slug: 'colonia-pet-perfume', name: 'Colônia Pet 120ml', category: 'higiene', species: 'all', brand: 'CleanPet', price: 27.9, stock: 31, reorderLevel: 10, rating: 4.4, description: 'Perfume suave que prolonga a sensação de limpeza.', photoSeed: 'higiene6' },
    { id: 22, slug: 'lenco-umedecido-pet-50un', name: 'Lenço Umedecido Pet 50un', category: 'higiene', species: 'all', brand: 'CleanPet', price: 17.9, stock: 64, reorderLevel: 15, rating: 4.5, description: 'Limpeza rápida de patas e pelagem entre os banhos.', photoSeed: 'higiene7' },

    // Brinquedos (7)
    { id: 23, slug: 'brinquedo-bola-mordedor', name: 'Bola Mordedor Resistente', category: 'brinquedos', species: 'dog', brand: 'PlayPet', price: 19.9, stock: 75, reorderLevel: 15, rating: 4.6, description: 'Bola de borracha atóxica para brincadeiras e mordidas.', photoSeed: 'brinq1' },
    { id: 24, slug: 'brinquedo-corda-dental', name: 'Corda Dental Trançada', category: 'brinquedos', species: 'dog', brand: 'PlayPet', price: 16.9, stock: 58, reorderLevel: 15, rating: 4.5, description: 'Corda de algodão que ajuda na limpeza dos dentes.', photoSeed: 'brinq2' },
    { id: 25, slug: 'brinquedo-ratinho-gato', name: 'Ratinho de Pelúcia c/ Catnip', category: 'brinquedos', species: 'cat', brand: 'PlayPet', price: 12.9, stock: 90, reorderLevel: 20, rating: 4.7, description: 'Brinquedo com catnip que desperta o instinto de caça.', photoSeed: 'brinq3', bestseller: true },
    { id: 26, slug: 'brinquedo-varinha-gato', name: 'Varinha Interativa Gatos', category: 'brinquedos', species: 'cat', brand: 'PlayPet', price: 22.9, stock: 5, reorderLevel: 10, rating: 4.8, description: 'Varinha com penas para horas de diversão felina.', photoSeed: 'brinq4', isNew: true },
    { id: 27, slug: 'brinquedo-pelucia-caes', name: 'Pelúcia com Apito Cães', category: 'brinquedos', species: 'dog', brand: 'PlayPet', price: 24.9, stock: 44, reorderLevel: 12, rating: 4.4, description: 'Pelúcia macia com apito interno que diverte os cães.', photoSeed: 'brinq5' },
    { id: 28, slug: 'brinquedo-frisbee', name: 'Frisbee Flexível', category: 'brinquedos', species: 'dog', brand: 'PlayPet', price: 27.9, stock: 38, reorderLevel: 10, rating: 4.5, description: 'Disco flexível para jogos de buscar ao ar livre.', photoSeed: 'brinq6' },
    { id: 29, slug: 'brinquedo-arranhador-gato', name: 'Arranhador Torre Gatos', category: 'brinquedos', species: 'cat', brand: 'FelizCat', price: 119.9, priceOld: 149.9, stock: 11, reorderLevel: 5, rating: 4.9, description: 'Torre arranhadora com plataformas e tocas para gatos.', photoSeed: 'brinq7' },

    // Acessórios (7)
    { id: 30, slug: 'coleira-ajustavel-caes-m', name: 'Coleira Ajustável Cães M', category: 'acessorios', species: 'dog', brand: 'WalkPet', price: 34.9, stock: 47, reorderLevel: 12, rating: 4.6, description: 'Coleira de nylon resistente com fecho de segurança.', photoSeed: 'acess1' },
    { id: 31, slug: 'guia-retratil-5m', name: 'Guia Retrátil 5m', category: 'acessorios', species: 'dog', brand: 'WalkPet', price: 69.9, stock: 23, reorderLevel: 8, rating: 4.7, description: 'Guia retrátil com trava e empunhadura ergonômica.', photoSeed: 'acess2', bestseller: true },
    { id: 32, slug: 'comedouro-duplo-inox', name: 'Comedouro Duplo Inox', category: 'acessorios', species: 'all', brand: 'HomePet', price: 44.9, stock: 30, reorderLevel: 10, rating: 4.8, description: 'Comedouro e bebedouro em aço inox com base antiderrapante.', photoSeed: 'acess3' },
    { id: 33, slug: 'cama-pet-porte-medio', name: 'Cama Pet Porte Médio', category: 'acessorios', species: 'all', brand: 'HomePet', price: 129.9, stock: 7, reorderLevel: 5, rating: 4.7, description: 'Cama macia e lavável, super aconchegante.', photoSeed: 'acess4' },
    { id: 34, slug: 'coleira-peitoral-gato', name: 'Peitoral com Guia Gatos', category: 'acessorios', species: 'cat', brand: 'WalkPet', price: 39.9, stock: 26, reorderLevel: 8, rating: 4.3, description: 'Peitoral confortável para passeios seguros com gatos.', photoSeed: 'acess5' },
    { id: 35, slug: 'caixa-transporte-n2', name: 'Caixa de Transporte Nº2', category: 'acessorios', species: 'all', brand: 'HomePet', price: 89.9, stock: 15, reorderLevel: 6, rating: 4.6, description: 'Caixa de transporte ventilada para pets de pequeno porte.', photoSeed: 'acess6' },
    { id: 36, slug: 'fonte-bebedouro-gatos', name: 'Fonte Bebedouro Gatos 2L', category: 'acessorios', species: 'cat', brand: 'FelizCat', price: 99.9, stock: 18, reorderLevel: 6, rating: 4.8, description: 'Fonte com filtro que incentiva a hidratação dos gatos.', photoSeed: 'acess7', isNew: true },

    // Medicamentos (5)
    { id: 37, slug: 'antipulgas-caes-10-25kg', name: 'Antipulgas Cães 10-25kg', category: 'medicamentos', species: 'dog', brand: 'VetLine', price: 64.9, stock: 36, reorderLevel: 10, rating: 4.8, description: 'Proteção contra pulgas e carrapatos por até 30 dias.', photoSeed: 'med1', bestseller: true },
    { id: 38, slug: 'antipulgas-gatos', name: 'Antipulgas Gatos', category: 'medicamentos', species: 'cat', brand: 'VetLine', price: 58.9, stock: 3, reorderLevel: 10, rating: 4.7, description: 'Pipeta de uso tópico contra pulgas e carrapatos em gatos.', photoSeed: 'med2' },
    { id: 39, slug: 'vermifugo-amplo-espectro', name: 'Vermífugo Amplo Espectro', category: 'medicamentos', species: 'all', brand: 'VetLine', price: 39.9, stock: 41, reorderLevel: 12, rating: 4.6, description: 'Vermífugo de amplo espectro para cães e gatos.', photoSeed: 'med3' },
    { id: 40, slug: 'suplemento-articular-caes', name: 'Suplemento Articular Cães', category: 'medicamentos', species: 'dog', brand: 'VetLine', price: 79.9, stock: 16, reorderLevel: 6, rating: 4.7, description: 'Condroitina e glucosamina para a saúde das articulações.', photoSeed: 'med4' },
    { id: 41, slug: 'suplemento-vitaminico-pet', name: 'Suplemento Vitamínico Pet', category: 'medicamentos', species: 'all', brand: 'VetLine', price: 54.9, stock: 21, reorderLevel: 8, rating: 4.5, description: 'Complexo vitamínico para imunidade e vitalidade.', photoSeed: 'med5' },
  ];

  // ===================== SERVICES (6) =====================
  const SERVICES = [
    { id: 1, slug: 'banho', name: 'Banho', category: 'banho', duration: 60, price: 55, description: 'Banho completo com produtos adequados ao tipo de pelagem, secagem e perfume.', icon: 'droplet' },
    { id: 2, slug: 'banho-tosa-higienica', name: 'Banho + Tosa Higiênica', category: 'banho', duration: 90, price: 85, description: 'Banho completo somado à tosa higiênica das áreas íntimas, patas e face.', icon: 'bath' },
    { id: 3, slug: 'tosa-completa', name: 'Tosa Completa', category: 'tosa', duration: 120, price: 110, description: 'Tosa na máquina ou na tesoura conforme a raça, com acabamento profissional.', icon: 'scissors' },
    { id: 4, slug: 'consulta-veterinaria', name: 'Consulta Veterinária', category: 'consulta', duration: 40, price: 130, description: 'Avaliação clínica completa com veterinário, anamnese e exame físico.', icon: 'stethoscope' },
    { id: 5, slug: 'vacinacao', name: 'Vacinação', category: 'vacina', duration: 20, price: 90, description: 'Aplicação de vacinas com atualização da carteirinha de vacinação.', icon: 'syringe' },
    { id: 6, slug: 'consulta-retorno', name: 'Consulta de Retorno', category: 'consulta', duration: 30, price: 70, description: 'Retorno para acompanhamento de tratamento ou avaliação pós-procedimento.', icon: 'clipboard' },
  ];

  // ===================== TUTORS (~18) =====================
  const TUTOR_NAMES = [
    'Marina Costa', 'Rafael Almeida', 'Juliana Reis', 'Bruno Santos', 'Camila Ferreira',
    'Diego Martins', 'Fernanda Lima', 'Gustavo Rocha', 'Helena Souza', 'Igor Pereira',
    'Larissa Gomes', 'Marcelo Dias', 'Natália Carvalho', 'Otávio Barbosa', 'Patrícia Mendes',
    'Renato Oliveira', 'Sofia Ribeiro', 'Thiago Nunes',
  ];

  const TUTORS = TUTOR_NAMES.map((name, i) => {
    const id = i + 1;
    const first = name.split(' ')[0].toLowerCase();
    return {
      id,
      name,
      email: `${first}@email.com`,
      phone: `+55 11 9${String(7000 + id).padStart(4, '0')}-${String(1000 + id * 7).slice(-4)}`,
      since: daysAgo(40 + i * 23),
      address: `Rua das Acácias, ${100 + id * 7} — São Paulo, SP`,
      avatarSeed: String(id),
    };
  });

  // ===================== PETS (~24) =====================
  const PET_SEEDS = [
    { name: 'Thor', species: 'dog', breed: 'Golden Retriever', ageYears: 4, weight: 32, sex: 'male', tutorId: 1, conditions: ['Displasia leve'] },
    { name: 'Luna', species: 'cat', breed: 'Siamês', ageYears: 3, weight: 4.2, sex: 'female', tutorId: 1, allergies: ['Frango'] },
    { name: 'Bidu', species: 'dog', breed: 'Poodle', ageYears: 7, weight: 8.5, sex: 'male', tutorId: 2 },
    { name: 'Mel', species: 'dog', breed: 'Labrador', ageYears: 2, weight: 28, sex: 'female', tutorId: 3, allergies: ['Pólen'] },
    { name: 'Frajola', species: 'cat', breed: 'SRD', ageYears: 5, weight: 5.1, sex: 'male', tutorId: 4 },
    { name: 'Nina', species: 'dog', breed: 'Shih Tzu', ageYears: 6, weight: 6.2, sex: 'female', tutorId: 5, conditions: ['Problema ocular'] },
    { name: 'Rex', species: 'dog', breed: 'Pastor Alemão', ageYears: 3, weight: 35, sex: 'male', tutorId: 6 },
    { name: 'Amora', species: 'cat', breed: 'Persa', ageYears: 4, weight: 4.8, sex: 'female', tutorId: 7, allergies: ['Pó'] },
    { name: 'Pingo', species: 'dog', breed: 'Dachshund', ageYears: 8, weight: 7.3, sex: 'male', tutorId: 8, conditions: ['Hérnia de disco'] },
    { name: 'Lola', species: 'dog', breed: 'Bulldog Francês', ageYears: 2, weight: 11, sex: 'female', tutorId: 9, allergies: ['Glúten'] },
    { name: 'Tom', species: 'cat', breed: 'Maine Coon', ageYears: 3, weight: 7.8, sex: 'male', tutorId: 10 },
    { name: 'Bella', species: 'dog', breed: 'Border Collie', ageYears: 5, weight: 18, sex: 'female', tutorId: 11 },
    { name: 'Simba', species: 'cat', breed: 'Bengal', ageYears: 1, ageMonths: 8, weight: 3.9, sex: 'male', tutorId: 12 },
    { name: 'Maya', species: 'dog', breed: 'Yorkshire', ageYears: 9, weight: 3.1, sex: 'female', tutorId: 13, conditions: ['Sopro cardíaco'] },
    { name: 'Bob', species: 'dog', breed: 'Beagle', ageYears: 4, weight: 13, sex: 'male', tutorId: 14, allergies: ['Carrapaticida X'] },
    { name: 'Cacau', species: 'cat', breed: 'SRD', ageYears: 2, weight: 4.4, sex: 'female', tutorId: 15 },
    { name: 'Zeus', species: 'dog', breed: 'Rottweiler', ageYears: 6, weight: 48, sex: 'male', tutorId: 16, conditions: ['Sobrepeso'] },
    { name: 'Pipoca', species: 'other', breed: 'Coelho', ageYears: 2, weight: 1.8, sex: 'female', tutorId: 17 },
    { name: 'Mingau', species: 'cat', breed: 'SRD', ageYears: 7, weight: 5.6, sex: 'male', tutorId: 18, conditions: ['Doença renal crônica'] },
    { name: 'Fred', species: 'dog', breed: 'Pug', ageYears: 3, weight: 9.2, sex: 'male', tutorId: 2, allergies: ['Frutos do mar'] },
    { name: 'Lili', species: 'dog', breed: 'Spitz Alemão', ageYears: 1, ageMonths: 5, weight: 4.5, sex: 'female', tutorId: 7 },
    { name: 'Tobias', species: 'other', breed: 'Calopsita', ageYears: 3, weight: 0.1, sex: 'male', tutorId: 11 },
    { name: 'Estrela', species: 'cat', breed: 'Angorá', ageYears: 5, weight: 4.0, sex: 'female', tutorId: 14 },
    { name: 'Duke', species: 'dog', breed: 'Husky Siberiano', ageYears: 2, weight: 24, sex: 'male', tutorId: 16 },
  ];

  const PETS = PET_SEEDS.map((s, i) => {
    const id = i + 1;
    return {
      id,
      name: s.name,
      species: s.species,
      breed: s.breed,
      birthdate: yearsAgo(s.ageYears, s.ageMonths || 0),
      weight: s.weight,
      sex: s.sex,
      tutorId: s.tutorId,
      photoSeed: String(id),
      allergies: s.allergies || [],
      conditions: s.conditions || [],
    };
  });

  // ===================== VACCINES (carteirinha) =====================
  const VACCINE_TYPES = ['V10 (Polivalente)', 'Antirrábica', 'Gripe Canina', 'Giárdia', 'Quádrupla Felina', 'Leucemia Felina'];

  const VACCINES = (() => {
    const out = [];
    let id = 1;
    PETS.forEach((pet) => {
      const n = pet.species === 'other' ? 1 : 2 + (pet.id % 2);
      for (let k = 0; k < n; k++) {
        const type = pet.species === 'cat' ? VACCINE_TYPES[3 + (k % 3)] : VACCINE_TYPES[k % 3];
        const appliedAgo = 30 + k * 120 + (pet.id % 5) * 10;
        out.push({
          id: id++,
          petId: pet.id,
          name: type,
          date: daysAgo(appliedAgo),
          nextDose: inDays(365 - appliedAgo + 30 + (pet.id % 4) * 5),
          vet: pet.id % 2 === 0 ? 'Dra. Marina Vet' : 'Dr. Paulo Vet',
          batch: `LT${1000 + id}`,
        });
      }
    });
    return out;
  })();

  // ===================== MEDICAL RECORDS (prontuário) =====================
  const COMPLAINTS = [
    'Apatia e perda de apetite há 2 dias.',
    'Coceira intensa e vermelhidão na pele.',
    'Vômito e diarreia desde ontem.',
    'Check-up de rotina, tutor sem queixas.',
    'Claudicação na pata traseira esquerda.',
    'Tosse seca persistente.',
  ];
  const EXAMS = [
    'Mucosas normocoradas, TPC < 2s, temperatura 38,6°C, hidratação preservada.',
    'Eritema cutâneo difuso, presença de descamação. Sem ectoparasitas visíveis.',
    'Abdômen levemente sensível à palpação, peristaltismo aumentado.',
    'Estado geral bom, escore corporal adequado, ausculta cardiopulmonar normal.',
    'Dor à flexão da articulação do joelho, sem crepitação evidente.',
  ];
  const DIAGNOSES = [
    'Gastroenterite inespecífica.',
    'Dermatite alérgica.',
    'Saudável — apto para rotina.',
    'Suspeita de lesão de ligamento; solicitado raio-X.',
    'Quadro viral leve de vias aéreas.',
  ];
  const PRESCRIPTIONS = [
    'Dieta leve por 3 dias; probiótico 1x/dia; retorno se persistir.',
    'Anti-histamínico conforme peso; shampoo medicamentoso 2x/semana.',
    'Manter vacinas e vermífugo em dia. Sem medicação.',
    'Anti-inflamatório 5 dias; repouso; reavaliar com exame de imagem.',
    'Hidratação, antitérmico se febre; isolamento de outros animais.',
  ];

  const MEDICAL_RECORDS = (() => {
    const out = [];
    let id = 1;
    PETS.forEach((pet) => {
      const n = 1 + (pet.id % 3);
      for (let k = 0; k < n; k++) {
        const idx = (pet.id + k) % COMPLAINTS.length;
        const dgIdx = (pet.id + k) % DIAGNOSES.length;
        out.push({
          id: id++,
          petId: pet.id,
          date: dayAt(-(15 + k * 90 + (pet.id % 7) * 3), 9 + (k % 6), (pet.id % 2) * 30),
          vet: pet.id % 2 === 0 ? 'Dra. Marina Vet' : 'Dr. Paulo Vet',
          complaint: COMPLAINTS[idx],
          exam: EXAMS[idx % EXAMS.length],
          diagnosis: DIAGNOSES[dgIdx],
          prescription: PRESCRIPTIONS[dgIdx],
          weight: +(pet.weight + (k - 1) * 0.4).toFixed(1),
        });
      }
    });
    return out;
  })();

  // ===================== APPOINTMENTS (~30, around today) =====================
  const APPOINTMENTS = (() => {
    const out = [];
    let id = 1;
    const plan = [
      { offset: 0, hour: 9, serviceId: 1, petId: 1, status: 'completed' },
      { offset: 0, hour: 9, serviceId: 4, petId: 19, status: 'completed' },
      { offset: 0, hour: 10, serviceId: 3, petId: 3, status: 'in_progress' },
      { offset: 0, hour: 11, serviceId: 2, petId: 6, status: 'scheduled' },
      { offset: 0, hour: 13, serviceId: 5, petId: 13, status: 'scheduled' },
      { offset: 0, hour: 14, serviceId: 1, petId: 10, status: 'scheduled' },
      { offset: 0, hour: 15, serviceId: 4, petId: 9, status: 'scheduled' },
      { offset: 0, hour: 16, serviceId: 3, petId: 21, status: 'scheduled' },
      { offset: 0, hour: 17, serviceId: 1, petId: 15, status: 'cancelled' },
      { offset: -1, hour: 9, serviceId: 4, petId: 17, status: 'completed' },
      { offset: -1, hour: 10, serviceId: 1, petId: 4, status: 'completed' },
      { offset: -1, hour: 11, serviceId: 5, petId: 8, status: 'completed' },
      { offset: -1, hour: 14, serviceId: 3, petId: 12, status: 'completed' },
      { offset: -2, hour: 10, serviceId: 2, petId: 2, status: 'completed' },
      { offset: -2, hour: 15, serviceId: 4, petId: 11, status: 'completed' },
      { offset: -3, hour: 9, serviceId: 1, petId: 24, status: 'completed' },
      { offset: -3, hour: 16, serviceId: 6, petId: 9, status: 'completed' },
      { offset: -5, hour: 11, serviceId: 5, petId: 5, status: 'completed' },
      { offset: -6, hour: 13, serviceId: 3, petId: 7, status: 'completed' },
      { offset: 1, hour: 9, serviceId: 1, petId: 16, status: 'scheduled' },
      { offset: 1, hour: 10, serviceId: 4, petId: 14, status: 'scheduled' },
      { offset: 1, hour: 11, serviceId: 2, petId: 20, status: 'scheduled' },
      { offset: 1, hour: 15, serviceId: 5, petId: 23, status: 'scheduled' },
      { offset: 2, hour: 9, serviceId: 3, petId: 18, status: 'scheduled' },
      { offset: 2, hour: 14, serviceId: 1, petId: 22, status: 'scheduled' },
      { offset: 3, hour: 10, serviceId: 4, petId: 1, status: 'scheduled' },
      { offset: 3, hour: 16, serviceId: 6, petId: 13, status: 'scheduled' },
      { offset: 4, hour: 11, serviceId: 2, petId: 3, status: 'scheduled' },
      { offset: 5, hour: 9, serviceId: 5, petId: 11, status: 'scheduled' },
      { offset: 6, hour: 14, serviceId: 1, petId: 17, status: 'scheduled' },
    ];
    plan.forEach((p) => {
      const svc = SERVICES.find((s) => s.id === p.serviceId);
      const pet = PETS.find((pt) => pt.id === p.petId);
      out.push({
        id: id++,
        serviceId: p.serviceId,
        petId: p.petId,
        tutorId: pet.tutorId,
        datetime: dayAt(p.offset, p.hour, (p.petId % 2) * 30),
        duration: svc.duration,
        price: svc.price,
        status: p.status,
        notes: '',
      });
    });
    return out;
  })();

  // ===================== ORDERS (loja) =====================
  const ORDERS = (() => {
    const statuses = ['delivered', 'shipped', 'paid', 'pending', 'cancelled'];
    const out = [];
    for (let i = 0; i < 14; i++) {
      const tutor = TUTORS[i % TUTORS.length];
      const nItems = 1 + (i % 3);
      const items = [];
      for (let k = 0; k < nItems; k++) {
        const prod = PRODUCTS[(i * 3 + k) % PRODUCTS.length];
        const qty = 1 + ((i + k) % 3);
        items.push({ productId: prod.id, name: prod.name, price: prod.price, qty });
      }
      const total = items.reduce((s, it) => s + it.price * it.qty, 0);
      out.push({
        id: i + 1,
        code: `PS-${2400 + i}`,
        tutorId: tutor.id,
        date: dayAt(-(i * 2), 10 + (i % 8)),
        items,
        total: +total.toFixed(2),
        status: statuses[i % statuses.length],
        fulfillment: i % 2 === 0 ? 'delivery' : 'pickup',
      });
    }
    return out;
  })();

  // ===================== DASHBOARD SERIES =====================
  const SALES_SERIES = {
    categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    sales: [142, 165, 158, 187, 201, 196, 224, 238, 210, 247, 268, 295],
    revenue: [9800, 11200, 10900, 12800, 13900, 13500, 15400, 16200, 14700, 17100, 18600, 20400],
  };

  // ---- Format helpers (port of lib/format.ts) ----
  const LOCALE_MAP = {
    'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
    en: { locale: 'en-US', currency: 'USD' },
    es: { locale: 'es-ES', currency: 'EUR' },
  };

  function formatCurrency(value, lang) {
    const cfg = LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  function formatCompact(value, lang) {
    const cfg = LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
    return new Intl.NumberFormat(cfg.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }

  function formatNumber(value, lang) {
    const cfg = LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
    return new Intl.NumberFormat(cfg.locale).format(value);
  }

  function formatDate(iso, lang) {
    const cfg = LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
    return new Intl.DateTimeFormat(cfg.locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  function formatDateTime(iso, lang) {
    const cfg = LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
    return new Intl.DateTimeFormat(cfg.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  }

  function formatTime(iso, lang) {
    const cfg = LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
    return new Intl.DateTimeFormat(cfg.locale, { timeStyle: 'short' }).format(new Date(iso));
  }

  function fromNow(iso, lang) {
    const cfg = LOCALE_MAP[lang || 'pt-BR'] || LOCALE_MAP['pt-BR'];
    const rtf = new Intl.RelativeTimeFormat(cfg.locale, { numeric: 'auto' });
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute');
    const hours = Math.round(mins / 60);
    if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
    const days = Math.round(hours / 24);
    return rtf.format(-days, 'day');
  }

  function petAgeYears(birthdate) {
    const b = new Date(birthdate);
    const now = new Date();
    let years = now.getFullYear() - b.getFullYear();
    const m = now.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < b.getDate())) years--;
    return Math.max(0, years);
  }

  function petAgeMonths(birthdate) {
    const b = new Date(birthdate);
    const now = new Date();
    return Math.max(0, (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth()));
  }

  // ---- Lookup helpers ----
  const productById = (id) => PRODUCTS.find((p) => p.id === id);
  const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
  const serviceById = (id) => SERVICES.find((s) => s.id === id);
  const serviceBySlug = (slug) => SERVICES.find((s) => s.slug === slug);
  const petById = (id) => PETS.find((p) => p.id === id);
  const tutorById = (id) => TUTORS.find((t) => t.id === id);

  global.Data = {
    productImage,
    petImage,
    tutorImage,
    serviceImage,
    PRODUCT_CATEGORIES,
    SPECIES,
    CATEGORY_ICONS,
    SERVICE_ICONS,
    PRODUCTS,
    SERVICES,
    TUTORS,
    PETS,
    VACCINES,
    MEDICAL_RECORDS,
    APPOINTMENTS,
    ORDERS,
    SALES_SERIES,
    formatCurrency,
    formatCompact,
    formatNumber,
    formatDate,
    formatDateTime,
    formatTime,
    fromNow,
    petAgeYears,
    petAgeMonths,
    productById,
    productBySlug,
    serviceById,
    serviceBySlug,
    petById,
    tutorById,
  };
})(window);
