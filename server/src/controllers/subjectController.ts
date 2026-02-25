import { Request, Response } from 'express';
import Subject from '../models/Subject';
import { Op } from 'sequelize';

export const createSubject = async (req: Request, res: Response) => {
    try {
        const { name, code, description } = req.body;

        const existingSubject = await Subject.findOne({ where: { code } });
        if (existingSubject) {
            return res.status(400).json({ message: 'Subject with this code already exists' });
        }

        const newSubject = await Subject.create({ name, code, description });
        res.status(201).json({ message: 'Subject created successfully', subject: newSubject });
    } catch (error: any) {
        res.status(500).json({ message: 'Error creating subject', error: error.message });
    }
};

export const getAllSubjects = async (req: Request, res: Response) => {
    try {
        const { search, page = 1, limit = 100 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const whereClause: any = {};
        if (search) {
            whereClause.name = { [Op.like]: `%${search}%` };
        }

        const { count, rows } = await Subject.findAndCountAll({
            where: whereClause,
            limit: Number(limit),
            offset: Number(offset),
        });

        res.status(200).json({
            total: count,
            totalPages: Math.ceil(count / Number(limit)),
            currentPage: Number(page),
            subjects: rows
        });
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching subjects', error: error.message });
    }
};

export const getSubjectById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const subjectId = Number(id);
        const subject = await Subject.findByPk(subjectId);

        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        res.status(200).json(subject);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching subject', error: error.message });
    }
};

export const updateSubject = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const subjectId = Number(id);
        const { name, code, description } = req.body;

        const subject = await Subject.findByPk(subjectId);
        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        // Check if code is being updated and if it conflicts
        if (code && code !== subject.code) {
            const existingSubject = await Subject.findOne({ where: { code } });
            if (existingSubject) {
                return res.status(400).json({ message: 'Subject code already in use' });
            }
        }

        await subject.update({ name, code, description });
        res.status(200).json({ message: 'Subject updated successfully', subject });
    } catch (error: any) {
        res.status(500).json({ message: 'Error updating subject', error: error.message });
    }
};

export const deleteSubject = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const subjectId = Number(id);
        const subject = await Subject.findByPk(subjectId);

        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        await subject.destroy();
        res.status(200).json({ message: 'Subject deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ message: 'Error deleting subject', error: error.message });
    }
};
