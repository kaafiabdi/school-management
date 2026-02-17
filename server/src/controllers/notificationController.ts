import { Request, Response } from 'express';
import { Notification } from '../models';

export const createNotification = async (req: Request, res: Response) => {
    const { userId, message, type } = req.body;

    try {
        const notification = await Notification.create({
            user_id: userId,
            message,
            type,
            is_read: false
        });

        res.status(201).json({ message: 'Notification created successfully', notification });
    } catch (error) {
        res.status(500).json({ message: 'Error creating notification', error });
    }
};

export const getMyNotifications = async (req: Request, res: Response) => {
    const userId = (req as any).user.id; // From authMiddleware

    try {
        const notifications = await Notification.findAll({
            where: { user_id: userId },
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notifications', error });
    }
};

export const markAsRead = async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.id;

    try {
        const nId = parseInt(id as string, 10);
        if (isNaN(nId)) return res.status(400).json({ message: 'Invalid notification ID' });

        const notification = await Notification.findOne({
            where: { id: nId, user_id: userId }
        });

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        await notification.update({ is_read: true });
        res.status(200).json({ message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating notification', error });
    }
};
