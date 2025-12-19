# Author Portal

## Быстрый старт
1. npm install
2. npx prisma migrate dev
3. npm run prisma:seed
4. npm run dev

## ENV пример
Смотрите файл `.env.example`, скопируйте его в `.env` и, при необходимости, измените значения `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.

## Аккаунт автора
- Email: `author@example.com`
- Пароль: `password123`

## Где менять роль
- Измените значение поля `role` в `prisma/seed.ts`, чтобы обновить роль автора при повторном запуске `npm run prisma:seed`.
- Для существующих пользователей роль можно обновить через Prisma Studio (`npx prisma studio`) или SQL-запрос в базе данных.
