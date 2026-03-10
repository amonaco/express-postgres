import { Router, Request, Response } from 'express';
import { query } from '../database';
import { User, UserWithMetadata } from '../types/user';
import { asyncHandler, AppError } from '../middleware/errorHandler';

const router = Router();

// GET all users
router.get(
  '/users',
  asyncHandler(async (req: Request, res: Response) => {
    const result = await query('SELECT * FROM "user" ORDER BY id');
    const users: User[] = result.rows;

    res.json({
      success: true,
      data: users,
      count: users.length,
    });
  })
);

// GET user by ID
router.get(
  '/users/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await query('SELECT * FROM "user" WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      const error: AppError = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const user: User = result.rows[0];
    res.json({
      success: true,
      data: user,
    });
  })
);

// GET user with metadata by ID
// This endpoint demonstrates a JOIN between the "user" and "user_metadata" tables to return a combined result.
// It also shows how to handle cases where metadata might not exist for a user (using LEFT JOIN).
router.get(
  '/users/:id/with-metadata',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await query(
      `
      SELECT 
        u.id, u.email, u.username, u.created_at, u.updated_at,
        um.id as metadata_id, um.first_name, um.last_name, um.phone, 
        um.address, um.created_at as metadata_created_at, um.updated_at as metadata_updated_at
      FROM "user" u
      LEFT JOIN user_metadata um ON u.id = um.user_id
      WHERE u.id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      const error: AppError = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const row = result.rows[0];
    const userWithMetadata: UserWithMetadata = {
      id: row.id,
      email: row.email,
      username: row.username,
      created_at: row.created_at,
      updated_at: row.updated_at,
      metadata: row.metadata_id ? {
        id: row.metadata_id,
        user_id: row.id,
        first_name: row.first_name,
        last_name: row.last_name,
        phone: row.phone,
        address: row.address,
        created_at: row.metadata_created_at,
        updated_at: row.metadata_updated_at,
      } : null,
    } as UserWithMetadata;

    res.json({
      success: true,
      data: userWithMetadata,
    });
  })
);

// GET all users with their metadata
router.get(
  '/users-with-metadata',
  asyncHandler(async (req: Request, res: Response) => {
    const result = await query(
      `
      SELECT 
        u.id, u.email, u.username, u.created_at, u.updated_at,
        um.id as metadata_id, um.first_name, um.last_name, um.phone, 
        um.address, um.created_at as metadata_created_at, um.updated_at as metadata_updated_at
      FROM "user" u
      LEFT JOIN user_metadata um ON u.id = um.user_id
      ORDER BY u.id
      `
    );

    const usersWithMetadata: UserWithMetadata[] = result.rows.map((row) => ({
      id: row.id,
      email: row.email,
      username: row.username,
      created_at: row.created_at,
      updated_at: row.updated_at,
      metadata: row.metadata_id ? {
        id: row.metadata_id,
        user_id: row.id,
        first_name: row.first_name,
        last_name: row.last_name,
        phone: row.phone,
        address: row.address,
        created_at: row.metadata_created_at,
        updated_at: row.metadata_updated_at,
      } : null,
    } as UserWithMetadata));

    res.json({
      success: true,
      data: usersWithMetadata,
      count: usersWithMetadata.length,
    });
  })
);

export default router;
