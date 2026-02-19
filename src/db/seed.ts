import { db } from '@/db';
import { categories, sources, status, users } from '@/db/schema';
import { hashPassword } from '@/lib/utils/password';

async function seed() {
	console.log('🌱 Starting database seed...');

	try {
		// Seed Users
		const [adminPassword, usuarioPassword, demoPassword] = await Promise.all([
			hashPassword('admin123'),
			hashPassword('teste123'),
			hashPassword('demo123'),
		]);

		const usersData = [
			{
				id: '550e8400-e29b-41d4-a716-446655440000',
				email: 'admin@moneyfy.com',
				name: 'Administrador',
				password: adminPassword,
			},
			{
				id: '550e8400-e29b-41d4-a716-446655440001',
				email: 'usuario@moneyfy.com',
				name: 'Usuário Teste',
				password: usuarioPassword,
			},
			{
				id: '550e8400-e29b-41d4-a716-446655440002',
				email: 'demo@moneyfy.com',
				name: 'Demo User',
				password: demoPassword,
			},
		];

		console.log('👤 Seeding users...');

		await db
			.insert(users)
			.values(usersData)
			.onConflictDoNothing({ target: users.email });

		console.log(`✅ Inserted ${usersData.length} users`);

		// Seed Categories
		const categoriesData = [
			{
				slug: 'housing',
				title: 'Moradia',
				description:
					'Despesas relacionadas à moradia como aluguel, condomínio, IPTU',
				color: 'blue',
				icon: 'Home',
			},
			{
				slug: 'food',
				title: 'Alimentação',
				description: 'Gastos com alimentação, supermercado, restaurantes',
				color: 'green',
				icon: 'UtensilsCrossed',
			},
			{
				slug: 'transport',
				title: 'Transporte',
				description: 'Transporte público, combustível, Uber, táxi',
				color: 'yellow',
				icon: 'Car',
			},
			{
				slug: 'utilities',
				title: 'Utilidades',
				description: 'Contas de luz, água, gás, internet, telefone',
				color: 'purple',
				icon: 'Zap',
			},
			{
				slug: 'health',
				title: 'Saúde',
				description: 'Gastos com saúde, farmácia, médico, plano de saúde',
				color: 'red',
				icon: 'Heart',
			},
			{
				slug: 'education',
				title: 'Educação',
				description: 'Cursos, livros, mensalidades escolares',
				color: 'cyan',
				icon: 'GraduationCap',
			},
			{
				slug: 'leisure',
				title: 'Lazer',
				description: 'Entretenimento, cinema, viagens, hobbies',
				color: 'pink',
				icon: 'Film',
			},
			{
				slug: 'other',
				title: 'Outros',
				description: 'Outras despesas que não se encaixam nas categorias acima',
				color: 'gray',
				icon: 'MoreHorizontal',
			},
		];

		console.log('📦 Seeding categories...');

		await db
			.insert(categories)
			.values(categoriesData)
			.onConflictDoNothing({ target: categories.slug });

		console.log(`✅ Inserted ${categoriesData.length} categories`);

		// Seed Sources
		const sourcesData = [
			{
				slug: 'salary',
				title: 'Salário',
				description: 'Renda mensal fixa de trabalho formal',
				color: 'green',
				icon: 'DollarSign',
			},
			{
				slug: 'freelance',
				title: 'Freela',
				description: 'Renda de trabalhos autônomos e projetos',
				color: 'blue',
				icon: 'Briefcase',
			},
			{
				slug: 'investment',
				title: 'Investimento',
				description: 'Rendimentos de investimentos e aplicações',
				color: 'purple',
				icon: 'TrendingUp',
			},
			{
				slug: 'sale',
				title: 'Venda',
				description: 'Renda de vendas de produtos ou serviços',
				color: 'cyan',
				icon: 'ShoppingBag',
			},
			{
				slug: 'gift',
				title: 'Presente',
				description: 'Valores recebidos como presente ou doação',
				color: 'pink',
				icon: 'Gift',
			},
			{
				slug: 'other',
				title: 'Outros',
				description: 'Outras origens de renda não categorizadas',
				color: 'gray',
				icon: 'MoreHorizontal',
			},
		];

		console.log('💰 Seeding sources...');

		await db
			.insert(sources)
			.values(sourcesData)
			.onConflictDoNothing({ target: sources.slug });

		console.log(`✅ Inserted ${sourcesData.length} sources`);

		const statusData = [
			{
				slug: 'paid',
				title: 'Paga',
				description: 'Despesa já foi paga',
				color: 'green',
				icon: 'CheckCircle2',
			},
			{
				slug: 'pending',
				title: 'Pendente',
				description: 'Despesa aguardando pagamento',
				color: 'yellow',
				icon: 'Clock',
			},
			{
				slug: 'overdue',
				title: 'Atrasada',
				description: 'Despesa vencida e não paga',
				color: 'red',
				icon: 'AlertCircle',
			},
		];

		console.log('📊 Seeding status...');

		await db
			.insert(status)
			.values(statusData)
			.onConflictDoNothing({ target: status.slug });

		console.log(`✅ Inserted ${statusData.length} status`);

		console.log('✨ Seed completed successfully!');
	} catch (error) {
		console.error('❌ Error seeding database:', error);
		process.exit(1);
	}
}

seed()
	.then(() => {
		console.log('🎉 Database seed finished!');
		process.exit(0);
	})
	.catch((error) => {
		console.error('💥 Fatal error:', error);
		process.exit(1);
	});
