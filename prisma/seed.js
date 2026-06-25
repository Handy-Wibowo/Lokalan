const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const asset = (name) => `/assets/${name}.png`;
const daysAgo = (days, hour = 10) => {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
};
const domesticDestination = {
  shippingScope: "DOMESTIC",
  shippingRegion: "DKI Jakarta",
  shippingPostalCode: "10110",
  shippingCountry: "Indonesia",
};

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  await prisma.review.deleteMany();
  await prisma.refundRequest.deleteMany();
  await prisma.commission.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productVerification.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.sellerVerification.deleteMany();
  await prisma.seller.deleteMany();
  await prisma.category.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.commissionSetting.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Admin Nusantara",
      email: "admin@example.com",
      passwordHash,
      role: "ADMIN",
    },
  });

  const buyer = await prisma.user.create({
    data: {
      name: "Maya Buyer",
      email: "buyer@example.com",
      passwordHash,
      role: "BUYER",
      carts: { create: {} },
    },
  });

  const sellerUser = await prisma.user.create({
    data: {
      name: "Sari Artisan",
      email: "seller@example.com",
      passwordHash,
      role: "SELLER",
    },
  });

  await prisma.commissionSetting.create({
    data: { name: "default", ratePercent: 10 },
  });

  const categories = await Promise.all([
    prisma.category.create({
      data: {
        nameId: "Batik",
        nameEn: "Batik",
        slug: "batik",
        descriptionId: "Kain dan produk batik dengan motif daerah.",
        descriptionEn: "Batik textiles and products with regional patterns.",
        imageUrl: asset("batik-v2"),
      },
    }),
    prisma.category.create({
      data: {
        nameId: "Anyaman",
        nameEn: "Woven Craft",
        slug: "woven-craft",
        descriptionId: "Tas, wadah, dan dekorasi dari serat alam.",
        descriptionEn: "Bags, vessels, and decor made with natural fibers.",
        imageUrl: asset("woven-bag"),
      },
    }),
    prisma.category.create({
      data: {
        nameId: "Ukiran Kayu",
        nameEn: "Wood Carving",
        slug: "wood-carving",
        descriptionId: "Ukiran dekoratif dari perajin lokal.",
        descriptionEn: "Decorative carvings by local artisans.",
        imageUrl: asset("wood-carving"),
      },
    }),
    prisma.category.create({
      data: {
        nameId: "Keramik",
        nameEn: "Ceramic",
        slug: "ceramic",
        descriptionId: "Keramik fungsional dan dekoratif.",
        descriptionEn: "Functional and decorative ceramics.",
        imageUrl: asset("ceramic"),
      },
    }),
    prisma.category.create({
      data: {
        nameId: "Aksesori Handmade",
        nameEn: "Handmade Accessories",
        slug: "handmade-accessories",
        descriptionId: "Aksesori kecil buatan tangan dengan detail lokal.",
        descriptionEn: "Small handmade accessories with local detail.",
        imageUrl: asset("accessories"),
      },
    }),
  ]);

  const [batik, woven, wood, ceramic, accessories] = categories;

  const sellers = await Promise.all([
    prisma.seller.create({
      data: {
        userId: sellerUser.id,
        storeName: "Rupa Rasa Craft",
        artisanName: "Sari Lestari",
        slug: "rupa-rasa-craft",
        location: "Yogyakarta, Indonesia",
        originRegion: "Yogyakarta",
        descriptionId:
          "Studio keluarga yang membuat batik, suvenir, dan aksesori dengan motif klasik Yogyakarta.",
        descriptionEn:
          "A family studio creating batik, souvenirs, and accessories with classic Yogyakarta motifs.",
        logoUrl: asset("artisan-rupa-rasa-v2"),
        verificationStatus: "APPROVED",
        verifications: {
          create: {
            status: "APPROVED",
            notes: "Demo verified seller.",
            reviewedById: admin.id,
            reviewedAt: new Date(),
          },
        },
      },
    }),
    prisma.seller.create({
      data: {
        user: {
          create: {
            name: "Made Artisan",
            email: "made@example.com",
            passwordHash,
            role: "SELLER",
          },
        },
        storeName: "Taksu Kayu Bali",
        artisanName: "Made Wirawan",
        slug: "taksu-kayu-bali",
        location: "Gianyar, Bali",
        originRegion: "Bali",
        descriptionId:
          "Bengkel kecil yang mengolah kayu lokal menjadi dekorasi rumah dan suvenir khas Bali.",
        descriptionEn:
          "A small workshop turning local wood into home decor and Balinese souvenirs.",
        logoUrl: asset("artisan-taksu"),
        verificationStatus: "APPROVED",
      },
    }),
    prisma.seller.create({
      data: {
        user: {
          create: {
            name: "Ayu Artisan",
            email: "ayu@example.com",
            passwordHash,
            role: "SELLER",
          },
        },
        storeName: "Lombok Tenun Studio",
        artisanName: "Ayu Prameswari",
        slug: "lombok-tenun-studio",
        location: "Sukarara, Lombok",
        originRegion: "Nusa Tenggara Barat",
        descriptionId:
          "Kelompok UMKM perempuan yang membuat tas anyaman dan kain tenun untuk pasar modern.",
        descriptionEn:
          "A women-led UMKM group making woven bags and textiles for modern buyers.",
        logoUrl: asset("artisan-lombok"),
        verificationStatus: "PENDING",
      },
    }),
  ]);

  const productData = [
    {
      seller: sellers[0],
      category: batik,
      nameId: "Batik Parang Klasik",
      nameEn: "Classic Parang Batik",
      slug: "batik-parang-klasik",
      descriptionId: "Kain batik tulis dengan motif parang dan warna sogan.",
      descriptionEn: "Hand-drawn batik cloth with parang motif and sogan tones.",
      price: 450000,
      materialId: "Katun primisima",
      materialEn: "Primisima cotton",
      size: "200 x 110 cm",
      stock: 12,
      originRegion: "Yogyakarta",
      culturalStoryId:
        "Motif parang melambangkan keteguhan dan kesinambungan. Produk ini dibuat bertahap melalui pencantingan dan pewarnaan tradisional.",
      culturalStoryEn:
        "The parang motif symbolizes resilience and continuity. This piece is made through staged hand-waxing and traditional dyeing.",
      image: "batik-v2",
      rating: 4.8,
    },
    {
      seller: sellers[2],
      category: woven,
      nameId: "Tas Anyaman Lombok",
      nameEn: "Lombok Woven Bag",
      slug: "tas-anyaman-lombok",
      descriptionId: "Tas tangan anyaman serat alam dengan pegangan kulit sintetis.",
      descriptionEn: "Natural-fiber woven handbag with synthetic leather handle.",
      price: 280000,
      materialId: "Ketak dan serat alam",
      materialEn: "Ketak and natural fiber",
      size: "28 x 18 x 12 cm",
      stock: 18,
      originRegion: "Lombok",
      culturalStoryId:
        "Anyaman ketak Lombok dikenal kuat dan ringan. Pola dibuat manual oleh kelompok perajin perempuan di desa.",
      culturalStoryEn:
        "Lombok ketak weaving is known for being sturdy and light. The pattern is handmade by village women artisans.",
      image: "woven-bag",
      rating: 4.6,
    },
    {
      seller: sellers[1],
      category: wood,
      nameId: "Ukiran Kayu Barong",
      nameEn: "Barong Wood Carving",
      slug: "ukiran-kayu-barong",
      descriptionId: "Panel ukiran kayu dekoratif dengan inspirasi wajah Barong.",
      descriptionEn: "Decorative carved wood panel inspired by the Barong face.",
      price: 650000,
      materialId: "Kayu suar",
      materialEn: "Suar wood",
      size: "40 x 30 cm",
      stock: 7,
      originRegion: "Bali",
      culturalStoryId:
        "Barong adalah simbol penjaga dalam budaya Bali. Setiap panel dipahat dan dihaluskan secara manual.",
      culturalStoryEn:
        "Barong is a guardian symbol in Balinese culture. Each panel is carved and finished by hand.",
      image: "wood-carving",
      rating: 4.9,
    },
    {
      seller: sellers[0],
      category: ceramic,
      nameId: "Cangkir Keramik Gerabah",
      nameEn: "Earthenware Ceramic Cup",
      slug: "cangkir-keramik-gerabah",
      descriptionId: "Cangkir keramik berglasir lembut untuk kopi atau teh.",
      descriptionEn: "Soft-glazed ceramic cup for coffee or tea.",
      price: 120000,
      materialId: "Tanah liat bakar",
      materialEn: "Fired clay",
      size: "300 ml",
      stock: 24,
      originRegion: "Kasongan",
      culturalStoryId:
        "Kasongan dikenal sebagai sentra gerabah Yogyakarta. Bentuk cangkir ini menjaga karakter tanah lokal.",
      culturalStoryEn:
        "Kasongan is known as a Yogyakarta earthenware center. This cup keeps the character of local clay.",
      image: "ceramic",
      rating: 4.4,
    },
    {
      seller: sellers[0],
      category: accessories,
      nameId: "Gelang Manik Nusantara",
      nameEn: "Nusantara Beaded Bracelet",
      slug: "gelang-manik-nusantara",
      descriptionId: "Gelang manik handmade dengan palet warna kain tradisional.",
      descriptionEn: "Handmade beaded bracelet with a traditional textile palette.",
      price: 85000,
      materialId: "Manik kaca dan tali nilon",
      materialEn: "Glass beads and nylon cord",
      size: "Adjustable",
      stock: 40,
      originRegion: "Jawa Tengah",
      culturalStoryId:
        "Palet warna terinspirasi dari pasar tradisional dan kain daerah, cocok sebagai suvenir ringan.",
      culturalStoryEn:
        "The colors are inspired by traditional markets and regional textiles, ideal as a lightweight souvenir.",
      image: "accessories",
      rating: 4.5,
    },
    {
      seller: sellers[1],
      category: wood,
      nameId: "Souvenir Kayu Pulau Dewata",
      nameEn: "Island Wood Souvenir",
      slug: "souvenir-kayu-pulau-dewata",
      descriptionId: "Miniatur dekoratif dari kayu lokal dengan finishing natural.",
      descriptionEn: "Decorative miniature made from local wood with natural finish.",
      price: 175000,
      materialId: "Kayu lokal",
      materialEn: "Local wood",
      size: "18 x 10 cm",
      stock: 15,
      originRegion: "Bali",
      culturalStoryId:
        "Dibuat sebagai kenang-kenangan daerah yang ringan dibawa wisatawan dan tetap bernilai budaya.",
      culturalStoryEn:
        "Created as a travel-friendly regional keepsake that still carries cultural value.",
      image: "souvenir",
      rating: 4.3,
    },
  ];

  const createdProducts = [];
  for (const item of productData) {
    const product = await prisma.product.create({
      data: {
        sellerId: item.seller.id,
        categoryId: item.category.id,
        nameId: item.nameId,
        nameEn: item.nameEn,
        slug: item.slug,
        descriptionId: item.descriptionId,
        descriptionEn: item.descriptionEn,
        price: item.price,
        materialId: item.materialId,
        materialEn: item.materialEn,
        size: item.size,
        stock: item.stock,
        originRegion: item.originRegion,
        culturalStoryId: item.culturalStoryId,
        culturalStoryEn: item.culturalStoryEn,
        verificationStatus: "APPROVED",
        isVerifiedProduct: true,
        isHandmade: true,
        isLocalProduct: true,
        averageRating: 0,
        images: {
          create: {
            url: asset(item.image),
            altId: item.nameId,
            altEn: item.nameEn,
            sortOrder: 0,
          },
        },
        verifications: {
          create: {
            status: "APPROVED",
            notes: "Seeded demo product verification.",
            reviewedById: admin.id,
            reviewedAt: new Date(),
          },
        },
      },
      include: { images: true },
    });
    createdProducts.push(product);
  }

  await prisma.blogPost.createMany({
    data: [
      {
        titleId: "Mengapa Cerita Produk Lokal Penting",
        titleEn: "Why Local Product Stories Matter",
        slug: "why-local-product-stories-matter",
        excerptId:
          "Cerita asal membantu pembeli melihat kerajinan sebagai karya budaya, bukan sekadar barang dekorasi.",
        excerptEn:
          "Origin stories help buyers see handicrafts as cultural works, not merely decorative objects.",
        contentId:
          "Setiap kerajinan lahir dari pilihan bahan, teknik, dan kebiasaan yang berkembang di suatu daerah. Ketika informasi itu disertakan, pembeli dapat memahami alasan sebuah motif, bentuk, atau proses membutuhkan waktu lebih panjang.\n\nCerita produk juga memberi ruang bagi perajin untuk menjelaskan keputusan mereka sendiri. Pada batik, misalnya, proses pencantingan dan pewarnaan berulang menjadi bagian penting dari nilai karya, bukan hanya langkah produksi yang tidak terlihat.\n\nBagi Lokalan, cerita budaya bukan tempelan pemasaran. Informasi asal, material, dan proses membantu pembeli membandingkan produk secara lebih adil sekaligus menjaga agar identitas perajin tetap terlihat dalam transaksi digital.",
        contentEn:
          "Every craft grows from materials, techniques, and habits developed in a particular region. When that context is included, buyers can understand why a motif, form, or process may require more time.\n\nProduct stories also give artisans room to explain their own decisions. In batik, for example, repeated wax drawing and dyeing are central to the value of the work, not invisible production steps.\n\nFor Lokalan, cultural stories are not marketing decoration. Information about origin, materials, and process helps buyers compare products more fairly while keeping the artisan's identity visible in a digital transaction.",
        imageUrl: asset("article-product-stories"),
        status: "PUBLISHED",
        publishedAt: daysAgo(7),
      },
      {
        titleId: "Panduan Membeli Kerajinan Autentik",
        titleEn: "Guide to Buying Authentic Handicrafts",
        slug: "guide-to-buying-authentic-handicrafts",
        excerptId:
          "Periksa material, jejak pengerjaan, asal produk, dan keterbukaan seller sebelum membeli kerajinan.",
        excerptEn:
          "Check materials, making marks, product origin, and seller transparency before buying a craft.",
        contentId:
          "Kerajinan autentik tidak selalu berarti setiap permukaannya sempurna. Perbedaan kecil pada anyaman, sapuan glasir, atau pahatan sering menunjukkan bahwa sebuah benda dikerjakan dengan tangan.\n\nMulailah dari informasi yang dapat diverifikasi: material, ukuran, daerah asal, nama perajin, dan foto produk yang jelas. Deskripsi yang baik menjelaskan proses tanpa membuat klaim budaya yang berlebihan.\n\nBandingkan harga dengan kerumitan kerja dan bahan, bukan hanya dengan ukuran barang. Di Lokalan, badge verifikasi adalah alat bantu demonstrasi untuk menandai pemeriksaan admin, tetapi pembeli tetap perlu membaca detail produk dan profil seller.",
        contentEn:
          "Authentic handicrafts do not always have perfectly uniform surfaces. Small differences in weaving, glaze, or carving often show that an object was worked by hand.\n\nStart with verifiable information: materials, dimensions, origin region, artisan name, and clear product photographs. A useful description explains the process without exaggerated cultural claims.\n\nCompare price with the complexity of the work and materials, not only the object's size. In Lokalan, verification badges are demonstration tools for admin checks, but buyers should still read the product details and seller profile.",
        imageUrl: asset("article-authentic-crafts"),
        status: "PUBLISHED",
        publishedAt: daysAgo(14),
      },
      {
        titleId: "Perajin Perempuan dan Pertumbuhan Komunitas",
        titleEn: "Women Artisans and Community Growth",
        slug: "women-artisans-and-community-growth",
        excerptId:
          "Kelompok perajin dapat berbagi keterampilan, menjaga kualitas, dan membuka akses pasar secara bersama.",
        excerptEn:
          "Artisan groups can share skills, maintain quality, and expand market access together.",
        contentId:
          "Banyak kerajinan berkembang melalui kerja komunitas. Dalam kelompok kecil, perajin dapat membagi tahap produksi, mengajarkan teknik kepada anggota baru, dan menyepakati standar kualitas tanpa menghilangkan ciri tiap pembuat.\n\nAkses pasar digital memberi peluang baru, tetapi juga menuntut foto, pencatatan stok, dan deskripsi yang konsisten. Pekerjaan ini lebih mudah dikelola ketika pengetahuan dan tanggung jawab dibagi di dalam kelompok.\n\nPrototype Lokalan menampilkan model sederhana tersebut melalui profil seller, cerita produk, dan laporan demonstrasi. Tujuannya bukan menggantikan hubungan komunitas, melainkan menunjukkan bagaimana teknologi dapat mendukungnya.",
        contentEn:
          "Many crafts grow through community work. In small groups, artisans can divide production stages, teach techniques to new members, and agree on quality standards without removing each maker's character.\n\nDigital market access creates new opportunities, but it also requires consistent photographs, stock records, and descriptions. These tasks are easier to manage when knowledge and responsibility are shared within the group.\n\nThe Lokalan prototype presents a simple version of that model through seller profiles, product stories, and demonstration reports. Its purpose is not to replace community relationships, but to show how technology can support them.",
        imageUrl: asset("article-artisan-community"),
        status: "PUBLISHED",
        publishedAt: daysAgo(21),
      },
      {
        titleId: "Rancangan Pameran Kerajinan Digital",
        titleEn: "Digital Craft Exhibition Draft",
        slug: "digital-craft-exhibition-draft",
        excerptId: "Draf internal untuk pengembangan konten setelah tugas akhir.",
        excerptEn: "Internal draft for content development after the final project.",
        contentId: "Draf ini tidak boleh tampil pada halaman publik.",
        contentEn: "This draft must not appear on public pages.",
        imageUrl: asset("article-product-stories"),
        status: "DRAFT",
      },
    ],
  });

  const firstProduct = createdProducts[0];
  const recentOrderDate = daysAgo(2);
  const order = await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: sellers[0].id,
      shippingName: "Maya Buyer",
      shippingPhone: "+628123456789",
      shippingAddress: "Jl. Demo Nusantara No. 1",
      shippingCity: "Jakarta",
      ...domesticDestination,
      shippingOption: "jne-regular-mock",
      voucherCode: "LOKAL10",
      subtotal: firstProduct.price,
      shippingFee: 25000,
      discount: 10000,
      total: firstProduct.price + 25000 - 10000,
      status: "COMPLETED",
      trackingNumber: "LOKAL-DEMO-0001",
      shippedAt: recentOrderDate,
      createdAt: recentOrderDate,
      items: {
        create: {
          productId: firstProduct.id,
          productNameId: firstProduct.nameId,
          productNameEn: firstProduct.nameEn,
          productImageUrl: firstProduct.images[0]?.url,
          unitPrice: firstProduct.price,
          quantity: 1,
          total: firstProduct.price,
        },
      },
      statusHistory: {
        createMany: {
          data: [
            { toStatus: "WAITING_PAYMENT", changedById: buyer.id, note: "Demo order created." },
            { fromStatus: "WAITING_PAYMENT", toStatus: "PAID", changedById: buyer.id, note: "Mock payment paid instantly." },
            { fromStatus: "PAID", toStatus: "PROCESSING", changedById: sellerUser.id, note: "Seller processed demo order." },
            { fromStatus: "PROCESSING", toStatus: "SHIPPED", changedById: sellerUser.id, note: "Mock shipment created." },
            { fromStatus: "SHIPPED", toStatus: "COMPLETED", changedById: buyer.id, note: "Demo completion." },
          ],
        },
      },
      transaction: {
        create: {
          paymentMethod: "mock-bank-transfer",
          mockReference: "MOCK-DEMO-0001",
          status: "PAID",
          amount: firstProduct.price + 25000 - 10000,
          paidAt: recentOrderDate,
          createdAt: recentOrderDate,
        },
      },
      commission: {
        create: {
          ratePercent: 10,
          amount: Math.round((firstProduct.price + 25000 - 10000) * 0.1),
          createdAt: recentOrderDate,
        },
      },
    },
    include: { items: true },
  });

  await prisma.review.create({
    data: {
      productId: firstProduct.id,
      orderId: order.id,
      orderItemId: order.items[0].id,
      buyerId: buyer.id,
      rating: 5,
      comment:
        "Kainnya indah dan cerita budayanya membantu saya memahami motifnya.",
      moderationStatus: "APPROVED",
    },
  });

  await prisma.product.update({
    where: { id: firstProduct.id },
    data: { averageRating: 5 },
  });

  const reviewProduct = createdProducts[3];
  const reviewOrderDate = daysAgo(12);
  const reviewOrder = await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: sellers[0].id,
      shippingName: "Maya Buyer",
      shippingPhone: "+628123456789",
      shippingAddress: "Jl. Demo Nusantara No. 1",
      shippingCity: "Jakarta",
      ...domesticDestination,
      shippingOption: "jnt-express-mock",
      subtotal: reviewProduct.price,
      shippingFee: 45000,
      discount: 0,
      total: reviewProduct.price + 45000,
      status: "COMPLETED",
      trackingNumber: "LOKAL-DEMO-0002",
      shippedAt: reviewOrderDate,
      createdAt: reviewOrderDate,
      items: {
        create: {
          productId: reviewProduct.id,
          productNameId: reviewProduct.nameId,
          productNameEn: reviewProduct.nameEn,
          productImageUrl: reviewProduct.images[0]?.url,
          unitPrice: reviewProduct.price,
          quantity: 1,
          total: reviewProduct.price,
        },
      },
      statusHistory: {
        createMany: {
          data: [
            { toStatus: "WAITING_PAYMENT", changedById: buyer.id, note: "Review demo order created." },
            { fromStatus: "WAITING_PAYMENT", toStatus: "PAID", changedById: buyer.id, note: "Mock payment paid instantly." },
            { fromStatus: "PAID", toStatus: "PROCESSING", changedById: sellerUser.id, note: "Seller processed review demo order." },
            { fromStatus: "PROCESSING", toStatus: "SHIPPED", changedById: sellerUser.id, note: "Mock shipment LOKAL-DEMO-0002 created." },
            { fromStatus: "SHIPPED", toStatus: "COMPLETED", changedById: buyer.id, note: "Order completed and ready for review." },
          ],
        },
      },
      transaction: {
        create: {
          paymentMethod: "mock-ewallet",
          mockReference: "MOCK-DEMO-0002",
          status: "PAID",
          amount: reviewProduct.price + 45000,
          paidAt: reviewOrderDate,
          createdAt: reviewOrderDate,
        },
      },
      commission: {
        create: {
          ratePercent: 10,
          amount: Math.round((reviewProduct.price + 45000) * 0.1),
          createdAt: reviewOrderDate,
        },
      },
      refundRequests: {
        create: {
          buyerId: buyer.id,
          reason: "Simulasi pengajuan refund yang sedang menunggu tinjauan admin.",
          status: "OPEN",
          createdAt: reviewOrderDate,
        },
      },
    },
    include: { items: true },
  });

  await prisma.review.create({
    data: {
      productId: reviewProduct.id,
      orderId: reviewOrder.id,
      orderItemId: reviewOrder.items[0].id,
      buyerId: buyer.id,
      rating: 4,
      comment: "Ulasan demo ini menunggu moderasi admin.",
      moderationStatus: "PENDING",
    },
  });

  const refundProduct = createdProducts[4];
  const shippedOrderDate = daysAgo(22);
  await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: sellers[0].id,
      shippingName: "Maya Buyer",
      shippingPhone: "+628123456789",
      shippingAddress: "Jl. Demo Nusantara No. 1",
      shippingCity: "Jakarta",
      ...domesticDestination,
      shippingOption: "jne-regular-mock",
      subtotal: refundProduct.price,
      shippingFee: 25000,
      discount: 0,
      total: refundProduct.price + 25000,
      status: "SHIPPED",
      trackingNumber: "LOKAL-DEMO-0003",
      shippedAt: shippedOrderDate,
      createdAt: shippedOrderDate,
      items: {
        create: {
          productId: refundProduct.id,
          productNameId: refundProduct.nameId,
          productNameEn: refundProduct.nameEn,
          productImageUrl: refundProduct.images[0]?.url,
          unitPrice: refundProduct.price,
          quantity: 1,
          total: refundProduct.price,
        },
      },
      statusHistory: {
        createMany: {
          data: [
            { toStatus: "WAITING_PAYMENT", changedById: buyer.id, note: "Refund demo order created." },
            { fromStatus: "WAITING_PAYMENT", toStatus: "PAID", changedById: buyer.id, note: "Mock payment paid instantly." },
            { fromStatus: "PAID", toStatus: "PROCESSING", changedById: sellerUser.id, note: "Seller processed refund demo order." },
            { fromStatus: "PROCESSING", toStatus: "SHIPPED", changedById: sellerUser.id, note: "Mock shipment LOKAL-DEMO-0003 created." },
          ],
        },
      },
      transaction: {
        create: {
          paymentMethod: "mock-bank-transfer",
          mockReference: "MOCK-DEMO-0003",
          status: "PAID",
          amount: refundProduct.price + 25000,
          paidAt: shippedOrderDate,
          createdAt: shippedOrderDate,
        },
      },
      commission: {
        create: {
          ratePercent: 10,
          amount: Math.round((refundProduct.price + 25000) * 0.1),
          createdAt: shippedOrderDate,
        },
      },
    },
  });

  const actionProduct = createdProducts[4];
  const actionOrderDate = daysAgo(1);
  await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: sellers[0].id,
      shippingName: "Maya Buyer",
      shippingPhone: "+628123456789",
      shippingAddress: "Jl. Demo Nusantara No. 1",
      shippingCity: "Jakarta",
      ...domesticDestination,
      shippingOption: "jne-regular-mock",
      subtotal: actionProduct.price,
      shippingFee: 25000,
      discount: 0,
      total: actionProduct.price + 25000,
      status: "PAID",
      createdAt: actionOrderDate,
      items: {
        create: {
          productId: actionProduct.id,
          productNameId: actionProduct.nameId,
          productNameEn: actionProduct.nameEn,
          productImageUrl: actionProduct.images[0]?.url,
          unitPrice: actionProduct.price,
          quantity: 1,
          total: actionProduct.price,
        },
      },
      statusHistory: {
        createMany: {
          data: [
            { toStatus: "WAITING_PAYMENT", changedById: buyer.id, note: "Seller action demo order created." },
            { fromStatus: "WAITING_PAYMENT", toStatus: "PAID", changedById: buyer.id, note: "Mock payment completed." },
          ],
        },
      },
      transaction: {
        create: {
          paymentMethod: "mock-bank-transfer",
          mockReference: "MOCK-DEMO-ACTION",
          status: "PAID",
          amount: actionProduct.price + 25000,
          paidAt: actionOrderDate,
          createdAt: actionOrderDate,
        },
      },
      commission: {
        create: {
          ratePercent: 10,
          amount: Math.round((actionProduct.price + 25000) * 0.1),
          createdAt: actionOrderDate,
        },
      },
    },
  });

  const internationalProduct = createdProducts[3];
  const internationalOrderDate = daysAgo(4);
  const internationalShippingFee = 650000;
  await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: sellers[0].id,
      shippingName: "Maya Buyer",
      shippingPhone: "+6591234567",
      shippingAddress: "10 Bayfront Avenue",
      shippingCity: "Singapore",
      shippingRegion: "Central Region",
      shippingPostalCode: "018956",
      shippingCountry: "Singapore",
      shippingScope: "INTERNATIONAL",
      shippingOption: "dhl-express-international-mock",
      subtotal: internationalProduct.price,
      shippingFee: internationalShippingFee,
      discount: 0,
      total: internationalProduct.price + internationalShippingFee,
      status: "PAID",
      createdAt: internationalOrderDate,
      items: {
        create: {
          productId: internationalProduct.id,
          productNameId: internationalProduct.nameId,
          productNameEn: internationalProduct.nameEn,
          productImageUrl: internationalProduct.images[0]?.url,
          unitPrice: internationalProduct.price,
          quantity: 1,
          total: internationalProduct.price,
        },
      },
      statusHistory: {
        createMany: {
          data: [
            {
              toStatus: "WAITING_PAYMENT",
              changedById: buyer.id,
              note: "International demo order created.",
            },
            {
              fromStatus: "WAITING_PAYMENT",
              toStatus: "PAID",
              changedById: buyer.id,
              note: "Mock PayPal payment completed.",
            },
          ],
        },
      },
      transaction: {
        create: {
          paymentMethod: "mock-paypal",
          mockReference: "MOCK-DEMO-INTL",
          status: "PAID",
          amount: internationalProduct.price + internationalShippingFee,
          paidAt: internationalOrderDate,
          createdAt: internationalOrderDate,
        },
      },
      commission: {
        create: {
          ratePercent: 10,
          amount: Math.round(
            (internationalProduct.price + internationalShippingFee) * 0.1,
          ),
          createdAt: internationalOrderDate,
        },
      },
    },
  });

  await prisma.product.create({
    data: {
      sellerId: sellers[2].id,
      categoryId: woven.id,
      nameId: "Sampel Anyaman Menunggu Verifikasi",
      nameEn: "Pending Woven Craft Sample",
      slug: "pending-woven-craft-sample",
      descriptionId: "Produk demonstrasi untuk antrean verifikasi admin.",
      descriptionEn: "Demonstration product for the admin verification queue.",
      price: 190000,
      materialId: "Serat alam",
      materialEn: "Natural fiber",
      size: "20 x 16 cm",
      stock: 5,
      originRegion: "Lombok",
      culturalStoryId: "Sampel internal yang tidak ditampilkan pada katalog publik.",
      culturalStoryEn: "An internal sample that is not shown in the public catalog.",
      verificationStatus: "PENDING",
      isVerifiedProduct: false,
      isActive: false,
      images: {
        create: {
          url: asset("woven-bag"),
          altId: "Sampel anyaman menunggu verifikasi",
          altEn: "Pending woven craft sample",
          sortOrder: 0,
        },
      },
      verifications: {
        create: {
          status: "PENDING",
          notes: "Seeded admin notification demo.",
        },
      },
    },
  });

  const refundedOrderDate = daysAgo(45);
  const refundedTotal = firstProduct.price + 25000;
  await prisma.order.create({
    data: {
      buyerId: buyer.id,
      sellerId: sellers[0].id,
      shippingName: "Maya Buyer",
      shippingPhone: "+628123456789",
      shippingAddress: "Jl. Demo Nusantara No. 1",
      shippingCity: "Jakarta",
      ...domesticDestination,
      shippingOption: "jne-regular-mock",
      subtotal: firstProduct.price,
      shippingFee: 25000,
      discount: 0,
      total: refundedTotal,
      status: "COMPLETED",
      trackingNumber: "LOKAL-DEMO-REFUND",
      shippedAt: refundedOrderDate,
      createdAt: refundedOrderDate,
      items: {
        create: {
          productId: firstProduct.id,
          productNameId: firstProduct.nameId,
          productNameEn: firstProduct.nameEn,
          productImageUrl: firstProduct.images[0]?.url,
          unitPrice: firstProduct.price,
          quantity: 1,
          total: firstProduct.price,
        },
      },
      statusHistory: {
        createMany: {
          data: [
            { toStatus: "WAITING_PAYMENT", changedById: buyer.id, note: "Historical refund demo created." },
            { fromStatus: "WAITING_PAYMENT", toStatus: "PAID", changedById: buyer.id, note: "Historical mock payment." },
            { fromStatus: "PAID", toStatus: "PROCESSING", changedById: sellerUser.id, note: "Historical order processed." },
            { fromStatus: "PROCESSING", toStatus: "SHIPPED", changedById: sellerUser.id, note: "Historical mock shipment." },
            { fromStatus: "SHIPPED", toStatus: "COMPLETED", changedById: buyer.id, note: "Historical order completed." },
          ],
        },
      },
      transaction: {
        create: {
          paymentMethod: "mock-bank-transfer",
          mockReference: "MOCK-DEMO-REFUNDED",
          status: "REFUNDED",
          amount: refundedTotal,
          paidAt: refundedOrderDate,
          createdAt: refundedOrderDate,
        },
      },
      commission: {
        create: {
          ratePercent: 10,
          amount: 0,
          createdAt: refundedOrderDate,
        },
      },
      refundRequests: {
        create: {
          buyerId: buyer.id,
          reason: "Simulasi refund lama untuk memperlihatkan laporan semua waktu.",
          status: "RESOLVED",
          adminNote: "Refund mock historis selesai.",
          reviewedById: admin.id,
          reviewedAt: refundedOrderDate,
          createdAt: refundedOrderDate,
        },
      },
    },
  });

  console.log("Seed complete. Demo accounts use password: Password123!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
