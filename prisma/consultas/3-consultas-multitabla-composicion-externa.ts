import { PrismaClient, type Departamento, type Empleado } from "@prisma/client";

const prisma = new PrismaClient();

try {
  console.log("C. Relaciones opcionales");

  console.log("\nEjercicio 35: Todos los empleados con su departamento");
  const empleados: (Empleado & { departamento: Departamento | null })[] = await prisma.empleado.findMany({
    include: { departamento: true },
    orderBy: { id: "asc" },
  });
  console.table(empleados.map(({ departamento, ...empleado }) => ({
    ...empleado,
    departamento: departamento?.nombre ?? null,
    presupuesto: departamento?.presupuesto ?? null,
    gastos: departamento?.gastos ?? null,
  })));

  console.log("\nEjercicio 36: Empleados pendientes de asignación");
  const empleadosSinDepartamento: Empleado[] = await prisma.empleado.findMany({
    where: { idDepartamento: null },
    orderBy: { id: "asc" },
  });
  console.table(empleadosSinDepartamento);

  console.log("\nEjercicio 37: Departamentos sin personal");
  const departamentosVacios: Departamento[] = await prisma.departamento.findMany({
    where: { empleados: { none: {} } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosVacios);

  console.log("\nEjercicio 38: Todos los empleados y todos los departamentos");
  const departamentos: (Departamento & { empleados: Empleado[] })[] = await prisma.departamento.findMany({
    include: { empleados: { orderBy: { id: "asc" } } },
    orderBy: { nombre: "asc" },
  });
  const listadoConjunto = [
    ...departamentos.flatMap(({ empleados, ...departamento }) =>
      (empleados.length ? empleados : [null]).map(empleado => ({
        departamento: departamento.nombre,
        empleado_id: empleado?.id ?? null,
        nombre: empleado?.nombre ?? null,
        apellido1: empleado?.apellido1 ?? null,
        apellido2: empleado?.apellido2 ?? null,
      }))),
    ...empleadosSinDepartamento.map(({ id, nombre, apellido1, apellido2 }) =>
      ({ departamento: null, empleado_id: id, nombre, apellido1, apellido2 })),
  ];
  console.table(listadoConjunto);

  console.log("\nEjercicio 39: Empleados sin departamento y departamentos vacíos");
  const casosSinRelacion = [
    ...empleadosSinDepartamento.map(({ id, nombre, apellido1, apellido2 }) =>
      ({ tipo: "empleado", id, nombre, apellido1, apellido2 })),
    ...departamentosVacios.map(({ id, nombre }) =>
      ({ tipo: "departamento", id, nombre, apellido1: null, apellido2: null })),
  ];
  console.table(casosSinRelacion);
} finally {
  await prisma.$disconnect();
}
