require('dotenv').config();
const { 
  sequelize, 
  User, 
  LetterType, 
  RequiredDocument 
} = require('../models');
const { hashPassword } = require('../utils/password');

const seedUsers = async () => {
  console.log('Seeding users...');
  
  const users = [
    {
      email: 'staff@kelurahan.id',
      password: 'staff123',
      full_name: 'Budi Santoso',
      role: 'staff',
    },
    {
      email: 'lurah@kelurahan.id',
      password: 'lurah123',
      full_name: 'Drs. Ahmad Wijaya',
      role: 'approver',
    },
  ];
  
  for (const userData of users) {
    const passwordHash = await hashPassword(userData.password);
    
    await User.findOrCreate({
      where: { email: userData.email },
      defaults: {
        email: userData.email,
        password_hash: passwordHash,
        full_name: userData.full_name,
        role: userData.role,
        is_active: true,
      },
    });
    
    console.log(`  ✓ ${userData.role.padEnd(10)} | ${userData.email} | password: ${userData.password}`);
  }
};

const seedLetterTypes = async () => {
  console.log('Seeding letter types & required documents...');
  
  const letterTypes = [
    {
      code: 'SKDU',
      name: 'Surat Keterangan Domisili Usaha',
      description: 'Surat keterangan yang menerangkan bahwa pemohon menjalankan usaha di alamat tertentu di wilayah Kelurahan Dago.',
      required_documents: [
        { document_name: 'Foto KTP Pemohon', description: 'Foto KTP yang masih berlaku, jelas terbaca', is_mandatory: true },
        { document_name: 'Foto Kartu Keluarga', description: 'Foto KK terbaru', is_mandatory: true },
        { document_name: 'Foto Tempat Usaha', description: 'Foto papan nama atau lokasi tempat usaha', is_mandatory: true },
      ],
    },
    {
      code: 'SKTM',
      name: 'Surat Keterangan Tidak Mampu',
      description: 'Surat keterangan yang menerangkan bahwa pemohon tergolong keluarga tidak mampu untuk keperluan beasiswa, bantuan kesehatan, atau lainnya.',
      required_documents: [
        { document_name: 'Foto KTP Pemohon', description: 'Foto KTP yang masih berlaku', is_mandatory: true },
        { document_name: 'Foto Kartu Keluarga', description: 'Foto KK terbaru', is_mandatory: true },
        { document_name: 'Surat Pernyataan Tidak Mampu', description: 'Surat pernyataan dari RT/RW setempat', is_mandatory: true },
      ],
    },
    {
      code: 'KTP',
      name: 'Surat Pengantar Pembuatan KTP',
      description: 'Surat pengantar dari kelurahan untuk keperluan pembuatan KTP baru atau penggantian KTP.',
      required_documents: [
        { document_name: 'Foto Kartu Keluarga', description: 'Foto KK terbaru yang mencantumkan pemohon', is_mandatory: true },
        { document_name: 'Foto KTP Lama', description: 'Untuk penggantian KTP (opsional untuk KTP baru)', is_mandatory: false },
      ],
    },
  ];
  
  for (const typeData of letterTypes) {
    const { required_documents, ...typeFields } = typeData;
    
    const [letterType] = await LetterType.findOrCreate({
      where: { code: typeFields.code },
      defaults: { ...typeFields, is_active: true },
    });
    
    console.log(`  ✓ ${typeFields.code.padEnd(6)} | ${typeFields.name}`);
    
    for (const docData of required_documents) {
      await RequiredDocument.findOrCreate({
        where: {
          letter_type_id: letterType.id,
          document_name: docData.document_name,
        },
        defaults: {
          ...docData,
          letter_type_id: letterType.id,
        },
      });
    }
  }
};

const seed = async () => {
  try {
    console.log('Starting seed process...\n');
    
    // Test connection
    await sequelize.authenticate();
    console.log('Database connected\n');
    
    // Run seeds
    await seedUsers();
    console.log('');
    await seedLetterTypes();
    
    console.log('\Seed completed successfully!');
    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('Staff:');
    console.log('Email:    staff@kelurahan.id');
    console.log('Password: staff123');
    console.log('Approver:');
    console.log('Email:    lurah@kelurahan.id');
    console.log('Password: lurah123');
    console.log('\nGanti password ini di production!');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();