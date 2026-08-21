import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PERMISSIONS, ROLES, FEATURE_MODULES } from '@rs-digital/shared';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const permissions = Object.values(PERMISSIONS).map((slug) => {
    const [module, action] = slug.split('.');
    return { module: module!, action: action!, slug, description: `${action} ${module}` };
  });

  for (const p of permissions) {
    await prisma.permission.upsert({
      where: { slug: p.slug },
      create: p,
      update: {},
    });
  }

  const allPermissions = await prisma.permission.findMany();

  for (const [slug, name] of Object.entries({
    [ROLES.SUPER_ADMIN]: 'Super Admin',
    [ROLES.ADMIN]: 'Admin',
    [ROLES.PRINCIPAL]: 'Principal',
    [ROLES.TEACHER]: 'Teacher',
    [ROLES.STUDENT]: 'Student',
    [ROLES.PARENT]: 'Parent',
    [ROLES.ACCOUNTANT]: 'Accountant',
    [ROLES.LIBRARIAN]: 'Librarian',
    [ROLES.RECEPTIONIST]: 'Receptionist',
    [ROLES.FRANCHISE_ADMIN]: 'Franchise Admin',
  })) {
    await prisma.role.upsert({
      where: { slug },
      create: {
        name,
        slug,
        isSystem: true,
        description: `System role: ${name}`,
        permissions: slug === ROLES.SUPER_ADMIN
          ? { create: allPermissions.map((p) => ({ permissionId: p.id })) }
          : undefined,
      },
      update: {},
    });
  }

  const institute = await prisma.institute.upsert({
    where: { code: 'RS-DIGITAL' },
    create: {
      name: 'RS Digital Library & Computer Institute',
      code: 'RS-DIGITAL',
      contact: { email: 'info@rsdigital.com', phone: '+91-0000000000' },
      address: { line1: 'Main Campus', city: 'City', state: 'State', pincode: '000000' },
    },
    update: {},
  });

  await prisma.branch.upsert({
    where: { instituteId_code: { instituteId: institute.id, code: 'MAIN' } },
    create: {
      instituteId: institute.id,
      name: 'Main Branch',
      code: 'MAIN',
      isFranchise: false,
    },
    update: {},
  });

  const superAdminRole = await prisma.role.findUnique({ where: { slug: ROLES.SUPER_ADMIN } });
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@rsdigital.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { instituteId_email: { instituteId: institute.id, email: adminEmail } },
    create: {
      instituteId: institute.id,
      email: adminEmail,
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      status: 'ACTIVE',
      roles: superAdminRole ? { create: [{ roleId: superAdminRole.id }] } : undefined,
    },
    update: {},
  });

  const siteSettings = [
    { key: 'branding.siteName', value: 'RS Digital Library & Computer Institute', group: 'branding', isPublic: true },
    { key: 'branding.tagline', value: 'Empowering Through Education & Technology', group: 'branding', isPublic: true },
    { key: 'branding.logoUrl', value: null, group: 'branding', isPublic: true },
    { key: 'branding.faviconUrl', value: null, group: 'branding', isPublic: true },
    { key: 'branding.primaryColor', value: '222.2 47.4% 11.2%', group: 'branding', isPublic: true },
    { key: 'branding.accentColor', value: '210 40% 96.1%', group: 'branding', isPublic: true },
    { key: 'contact.email', value: 'info@rsdigital.com', group: 'contact', isPublic: true },
    { key: 'contact.phone', value: '+91-0000000000', group: 'contact', isPublic: true },
    { key: 'contact.address', value: 'Main Campus, City, State - 000000', group: 'contact', isPublic: true },
    { key: 'seo.metaTitle', value: 'RS Digital Library & Computer Institute', group: 'seo', isPublic: true },
    { key: 'seo.metaDescription', value: 'Premier computer institute offering courses, library, and certification programs.', group: 'seo', isPublic: true },
    { key: 'social.facebook', value: '', group: 'social', isPublic: true },
    { key: 'social.instagram', value: '', group: 'social', isPublic: true },
    { key: 'social.youtube', value: '', group: 'social', isPublic: true },
  ];

  for (const s of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      create: s,
      update: { value: s.value },
    });
  }

  const emailTemplates = [
    {
      slug: 'password-reset',
      name: 'Password Reset',
      subject: 'Reset Your Password - {{siteName}}',
      bodyHtml: '<p>Hello {{name}},</p><p>Click <a href="{{resetUrl}}">here</a> to reset your password.</p>',
      variables: ['name', 'resetUrl', 'siteName'],
    },
    {
      slug: 'welcome',
      name: 'Welcome Email',
      subject: 'Welcome to {{siteName}}',
      bodyHtml: '<p>Hello {{name}},</p><p>Welcome to our institute platform.</p>',
      variables: ['name', 'siteName'],
    },
  ];

  for (const t of emailTemplates) {
    await prisma.emailTemplate.upsert({
      where: { slug: t.slug },
      create: t,
      update: {},
    });
  }

  const featureFlags = Object.entries(FEATURE_MODULES).map(([key, moduleKey]) => ({
    key: moduleKey,
    name: key.replace(/_/g, ' '),
    enabled: ['website', 'students'].includes(moduleKey),
  }));

  for (const f of featureFlags) {
    await prisma.featureFlag.upsert({
      where: { key: f.key },
      create: f,
      update: {},
    });
  }

  for (const location of ['header', 'footer', 'sidebar']) {
    await prisma.menu.upsert({
      where: { location },
      create: { name: location, location },
      update: {},
    });
  }

  const headerMenu = await prisma.menu.findUnique({ where: { location: 'header' } });
  if (headerMenu) {
    const count = await prisma.menuItem.count({ where: { menuId: headerMenu.id } });
    if (count === 0) {
      await prisma.menuItem.createMany({
        data: [
          { menuId: headerMenu.id, label: 'Home', url: '/', order: 0 },
          { menuId: headerMenu.id, label: 'Courses', url: '/courses', order: 1 },
          { menuId: headerMenu.id, label: 'About', url: '/about', order: 2 },
          { menuId: headerMenu.id, label: 'Contact', url: '/contact', order: 3 },
        ],
      });
    }
  }

  const sidebarMenu = await prisma.menu.findUnique({ where: { location: 'sidebar' } });
  if (sidebarMenu) {
    const count = await prisma.menuItem.count({ where: { menuId: sidebarMenu.id } });
    if (count === 0) {
      await prisma.menuItem.createMany({
        data: [
          { menuId: sidebarMenu.id, label: 'Dashboard', url: '/dashboard', icon: 'layout-dashboard', order: 0 },
          { menuId: sidebarMenu.id, label: 'Site Settings', url: '/dashboard/admin/settings', icon: 'settings', order: 1, permissionSlug: 'cms.settings' },
          { menuId: sidebarMenu.id, label: 'Users', url: '/dashboard/admin/users', icon: 'users', order: 2, permissionSlug: 'users.list' },
          { menuId: sidebarMenu.id, label: 'CMS Pages', url: '/dashboard/admin/pages', icon: 'file-text', order: 3, permissionSlug: 'cms.pages' },
          { menuId: sidebarMenu.id, label: 'Feature Flags', url: '/dashboard/admin/feature-flags', icon: 'flag', order: 4, permissionSlug: 'settings.feature-flags' },
        ],
      });
    }
  }

  await prisma.cmsPage.upsert({
    where: { slug: 'about' },
    create: {
      slug: 'about',
      title: 'About Us',
      content: { blocks: [{ type: 'paragraph', text: 'Welcome to RS Digital Library & Computer Institute.' }] },
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'About Us',
      metaDescription: 'Learn about our institute',
    },
    update: {},
  });

  await prisma.whatsAppConfig.deleteMany({});
  await prisma.whatsAppConfig.create({ data: { provider: 'generic', isEnabled: false } });

  const existingNotif = await prisma.notification.count({ where: { userId: admin.id } });
  if (existingNotif === 0) {
    await prisma.notification.create({
      data: {
        userId: admin.id,
        title: 'Welcome to RS Digital ERP',
        message: 'Your Super Admin account is ready. Configure site settings and manage users from the dashboard.',
        type: 'info',
      },
    });
  }

  const mainBranch = await prisma.branch.findUnique({
    where: { instituteId_code: { instituteId: institute.id, code: 'MAIN' } },
  });

  const sampleCourse = await prisma.course.upsert({
    where: { slug: 'computer-basics' },
    create: {
      name: 'Computer Basics',
      slug: 'computer-basics',
      description: 'Foundation course in computer literacy and office applications.',
      duration: '3 Months',
      fee: 5000,
      isFeatured: true,
      isActive: true,
    },
    update: {},
  });

  const studentCount = await prisma.student.count();
  if (studentCount === 0) {
    await prisma.student.create({
      data: {
        instituteId: institute.id,
        branchId: mainBranch?.id,
        admissionNo: `ADM-${new Date().getFullYear()}-DEMO01`,
        verifyCode: 'DEMO1234',
        firstName: 'Demo',
        lastName: 'Student',
        email: 'demo.student@rsdigital.com',
        phone: '+91-9999999999',
        courseId: sampleCourse.id,
        batchName: 'Batch A',
        status: 'ACTIVE',
        verified: true,
      },
    });
  }

  const certCount = await prisma.certificate.count();
  if (certCount === 0) {
    await prisma.certificate.create({
      data: {
        certificateNo: `CERT-${new Date().getFullYear()}-DEMO01`,
        verifyCode: 'CERTDEMO1',
        studentName: 'Demo Student',
        courseName: 'Computer Basics',
        issueDate: new Date(),
      },
    });
  }

  const galleryCount = await prisma.galleryItem.count();
  if (galleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: [
        { title: 'Computer Lab', description: 'Modern computer lab facilities', imageUrl: 'https://placehold.co/800x600/1e293b/ffffff?text=Computer+Lab', order: 0 },
        { title: 'Library', description: 'Digital library with extensive resources', imageUrl: 'https://placehold.co/800x600/334155/ffffff?text=Library', order: 1 },
      ],
    });
  }

  const eventCount = await prisma.event.count();
  if (eventCount === 0) {
    await prisma.event.create({
      data: {
        title: 'Annual Tech Fest',
        slug: 'annual-tech-fest',
        description: 'Join us for our annual technology festival featuring workshops, competitions, and guest lectures.',
        location: 'Main Campus',
        startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        isPublished: true,
      },
    });
  }

  const blogCount = await prisma.blogPost.count();
  if (blogCount === 0) {
    await prisma.blogPost.create({
      data: {
        title: 'Welcome to RS Digital Institute',
        slug: 'welcome-to-rs-digital',
        excerpt: 'Learn about our mission to empower students through education and technology.',
        content: 'We are committed to providing quality computer education and library services to help students succeed in the digital age.',
        author: 'Admin',
        isPublished: true,
        publishedAt: new Date(),
      },
    });
  }

  if (headerMenu) {
    const extraItems = [
      { label: 'Gallery', url: '/gallery', order: 4 },
      { label: 'Events', url: '/events', order: 5 },
      { label: 'Blog', url: '/blog', order: 6 },
      { label: 'Admission', url: '/admission', order: 7 },
    ];
    for (const item of extraItems) {
      const exists = await prisma.menuItem.findFirst({ where: { menuId: headerMenu.id, url: item.url } });
      if (!exists) {
        await prisma.menuItem.create({ data: { menuId: headerMenu.id, ...item } });
      }
    }
  }

  console.log(`Seed complete. Super Admin: ${adminEmail}`);
  console.log('Demo student verify code: DEMO1234');
  console.log('Demo certificate verify code: CERTDEMO1');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
