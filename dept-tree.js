/* Banana department tree: one level-1 store type, then the fine supermarket
   departments (level 2) and their sub departments (level 3). Counts are read
   from the catalogue at runtime so the tree never drifts from the data. */
globalThis.BananaDeptTree = {
  l1: [
    { name: 'سوبرماركت', mark: '🛒', href: '#markets/grocery' },
    { name: 'صيدلية', mark: '✚', href: '#markets/pharmacy' },
    { name: 'مطاعم', mark: '🍴', href: '#markets/restaurant' },
    { name: 'كافيهات', mark: '☕', svg: 'assets/dept/04-tea-coffee.svg', href: '#markets/cafe' },
    { name: 'هايبر ماركت', mark: '🏬', href: '#markets/hyper' },
    { name: 'جاهز وفريش', mark: '🥗' },
  ],
  l2: [
    { name: 'ألبان وبيض', mark: '🥛', svg: 'assets/dept/01-dairy.svg',
      subs: ['ألبان', 'أجبان', 'زبدة وسمن', 'بيض'] },
    { name: 'مخبوزات', mark: '🥖' },
    { name: 'خضار وفاكهة', mark: '🥬' },
    { name: 'لحوم ودواجن وأسماك', mark: '🐟' },
    { name: 'لحوم باردة', mark: '🥓' },
    { name: 'مجمدات', mark: '❄', svg: 'assets/dept/07-frozen.svg' },
    { name: 'بقالة', mark: '🛍', svg: 'assets/dept/05-grocery.svg',
      subs: ['مكرونة وأرز', 'معلبات وبرطمانات', 'زيوت وخل', 'صلصات وتوابل', 'دقيق وسكر'] },
    { name: 'مشروبات', mark: '🧃', svg: 'assets/dept/03-drinks.svg',
      subs: ['مياه', 'غازية', 'عصائر', 'شاي وقهوة'],
      subSvg: { 'عصائر': 'assets/dept/02-juices.svg', 'شاي وقهوة': 'assets/dept/04-tea-coffee.svg' } },
    { name: 'سناكس وبسكويت', mark: '🍪', svg: 'assets/dept/06-snacks.svg' },
    { name: 'مكسرات', mark: '🥜' },
    { name: 'حبوب إفطار', mark: '🥣' },
    { name: 'شوكولاتة وحلوى', mark: '🍫' },
    { name: 'مستلزمات أطفال', mark: '🍼', svg: 'assets/dept/12-baby.svg' },
    { name: 'نظافة وعناية شخصية', mark: '🫧', svg: 'assets/dept/09-personal-care.svg',
      subs: ['وجه', 'جسم', 'شعر', 'فم', 'مناديل', 'فوط نسائية'],
      subSvg: { 'شعر': 'assets/dept/11-hair-care.svg', 'فم': 'assets/dept/10-oral-care.svg' } },
    { name: 'منظفات ومنزل', mark: '🧽', svg: 'assets/dept/08-cleaning.svg' },
    { name: 'أدوات منزلية', mark: '🧺' },
  ],
};
