import { Project } from '../models/Project';

export class ProjectService {
  
  // 1. VYTVOR projekt
  async createProject(userId: string, projectId: string, name: string) {
    try {
      const project = new Project({
        userId,
        projectId,
        name,
        chatIds: [],
      });
      await project.save();
      console.log(`📁 Projekt "${name}" vytvorený`);
      return project;
    } catch (error) {
      console.error('❌ Create project error:', error);
      return null;
    }
  }

  // 2. NAČÍTAJ všetky projekty
  async getProjects(userId: string) {
    try {
      const projects = await Project.find({ userId });
      return projects.map(p => ({
        id: p.projectId,
        name: p.name,
        chatIds: p.chatIds,
      }));
    } catch (error) {
      console.error('❌ Get projects error:', error);
      return [];
    }
  }

  // 3. AKTUALIZUJ projekt (pridaj/odobrať chat)
  async updateProject(projectId: string, chatIds: string[]) {
    try {
      const project = await Project.findOne({ projectId });
      if (project) {
        project.chatIds = chatIds;
        await project.save();
        console.log(`📁 Projekt "${project.name}" aktualizovaný`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Update project error:', error);
      return false;
    }
  }

  // 4. PREMENUJ projekt
  async renameProject(projectId: string, newName: string) {
    try {
      const project = await Project.findOne({ projectId });
      if (project) {
        project.name = newName;
        await project.save();
        console.log(`📁 Projekt premenovaný na "${newName}"`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Rename project error:', error);
      return false;
    }
  }

  // 5. VYMAŽ projekt
  async deleteProject(projectId: string) {
    try {
      await Project.deleteOne({ projectId });
      console.log(`🗑️ Projekt vymazaný`);
      return true;
    } catch (error) {
      console.error('❌ Delete project error:', error);
      return false;
    }
  }
}

export const projectService = new ProjectService();