// People/Staff data processor
// This file processes the offices.json data into a searchable format

import officesData from "./offices.json";

// Process offices data into a flat searchable array
const processPeopleData = () => {
  const people = [];

  officesData.forEach((department) => {
    if (department.items && Array.isArray(department.items)) {
      department.items.forEach((person) => {
        // Skip entries that are just headers/labels
        if (
          person.NAME &&
          (person.EMAIL !== undefined ||
            person.Email !== undefined ||
            person.BUILDING)
        ) {
          people.push({
            id: `person-${people.length + 1}`,
            name: person.NAME || "",
            department: department.category || "",
            designation: person.DESIGNATION || "",
            building: person.BUILDING || "",
            office: person.OFFICE || "",
            extension: person.EXT || "",
            phone: person.EXT ? `+212 535 86 ${person.EXT}` : "",
            email: person.Email || person.EMAIL || "",
          });
        }
      });
    }
  });

  return people;
};

// Pre-process the data for immediate use
export const PEOPLE_DATA = processPeopleData();

// Get all unique departments
export const getDepartments = () => {
  return officesData.map((dept) => dept.category).filter(Boolean);
};

// Search people by name, department, or building
export const searchPeople = (query) => {
  if (!query || query.trim() === "") return [];

  const searchTerm = query.toLowerCase().trim();

  return PEOPLE_DATA.filter((person) => {
    const nameMatch = person.name.toLowerCase().includes(searchTerm);
    const deptMatch = person.department.toLowerCase().includes(searchTerm);
    const buildingMatch = person.building.toLowerCase().includes(searchTerm);
    const designationMatch = person.designation
      .toLowerCase()
      .includes(searchTerm);

    return nameMatch || deptMatch || buildingMatch || designationMatch;
  });
};

// Get people by building
export const getPeopleByBuilding = (buildingId) => {
  const buildingNum = buildingId.replace("building-", "").toUpperCase();
  return PEOPLE_DATA.filter(
    (person) =>
      person.building.toUpperCase() === buildingNum ||
      person.building.toUpperCase() === buildingNum.replace("B", ""),
  );
};

// Get people by department
export const getPeopleByDepartment = (department) => {
  return PEOPLE_DATA.filter(
    (person) => person.department.toLowerCase() === department.toLowerCase(),
  );
};

export { processPeopleData };

export default {
  processPeopleData,
  getDepartments,
  searchPeople,
  getPeopleByBuilding,
  getPeopleByDepartment,
  PEOPLE_DATA,
};
