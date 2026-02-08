import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const password = await hash('sararaz', 12)
    const user = await prisma.user.upsert({
        where: { id: '1' },
        update: {
            password
        },
        create: {
            id: '1',
            email: 'user@example.com',
            name: 'Test User',
            role: 'ADMIN',
            password
        },
    })
    console.log({ user })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
