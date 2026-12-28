import prisma, { isPrismaConnected } from '../prisma/client.js';
import { inMemoryMenuItems } from './adminController.js';

/**
 * GET /api/menu (Public Menu with category, dietary, search, and signature filters)
 */
export async function getPublicMenu(req, res, next) {
  try {
    const { category, search, isVeg, isSpicy, isGlutenFree, signatureOnly } = req.query;

    if (prisma && isPrismaConnected) {
      try {
        const whereClause = {
          available: true,
        };

        if (category && category !== 'All') {
          whereClause.category = { equals: category, mode: 'insensitive' };
        }

        if (search) {
          whereClause.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ];
        }

        if (isVeg === 'true') whereClause.isVeg = true;
        if (isSpicy === 'true') whereClause.isSpicy = true;
        if (isGlutenFree === 'true') whereClause.isGlutenFree = true;
        if (signatureOnly === 'true') whereClause.isSignature = true;

        const dishes = await prisma.menuItem.findMany({
          where: whereClause,
          orderBy: { title: 'asc' },
        });

        return res.json({ success: true, count: dishes.length, dishes });
      } catch (err) {
        console.warn('[Public Menu] Prisma notice:', err.message);
      }
    }

    // In-memory fallback
    let filtered = inMemoryMenuItems.filter((d) => d.available !== false);

    if (category && category !== 'All') {
      filtered = filtered.filter((d) => d.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          (d.description && d.description.toLowerCase().includes(q))
      );
    }

    if (isVeg === 'true') filtered = filtered.filter((d) => !!d.isVeg);
    if (isSpicy === 'true') filtered = filtered.filter((d) => !!d.isSpicy);
    if (isGlutenFree === 'true') filtered = filtered.filter((d) => !!d.isGlutenFree);
    if (signatureOnly === 'true') filtered = filtered.filter((d) => !!d.isSignature);

    return res.json({
      success: true,
      count: filtered.length,
      dishes: filtered.sort((a, b) => a.title.localeCompare(b.title)),
    });
  } catch (err) {
    next(err);
  }
}
