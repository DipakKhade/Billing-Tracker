import { API_URL } from "../config";


export const getProjects = async () => {
  const res = await fetch(`${API_URL}/project/get_all_projects`);
  return res.json();
};

export const getDepts = async () => {
  const res = await fetch(`${API_URL}/department/get_all_departments`);
  return res.json();
};