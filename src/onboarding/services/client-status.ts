export const mapClientStatus = (value: string) => {
  if (value === "paused") return "inactivo";
  if (value === "archived") return "inactivo";
  return "activo";
};
