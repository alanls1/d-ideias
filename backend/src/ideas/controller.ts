import type { Request, Response } from 'express';
import service from './service.js';

type IdParams = { id: string };

const list = async (req: Request, res: Response) => {
  const filters = req.query;
  const ideas = await service.list(filters);
  res.json(ideas);
};

const findById = async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;
  const idea = await service.findById(id);
  res.json(idea);
};

const create = async (req: Request, res: Response) => {
  const data = req.body;
  const idea = await service.create(data);
  res.status(201).json(idea);
};

const update = async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;
  const data = req.body;
  const idea = await service.update(id, data);
  res.json(idea);
};

const updateStatus = async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;
  const data = req.body;
  const idea = await service.updateStatus(id, data);
  res.json(idea);
};

const setArchived = async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;
  const data = req.body;
  const idea = await service.setArchived(id, data);
  res.json(idea);
};

const addComment = async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;
  const data = req.body;
  const comment = await service.addComment(id, data);
  res.status(201).json(comment);
};

export default { list, findById, create, update, updateStatus, setArchived, addComment };
