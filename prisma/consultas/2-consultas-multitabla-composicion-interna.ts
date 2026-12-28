import { PrismaClient, type Departamento, type Empleado } from "@prisma/client";

type EmpleadoConDepartamento = Empleado & { departamento: Departamento | null };

const prisma = new PrismaClient();

try {
  console.log("B. Empleados con departamento");

  console.log("\nEjercicio 25: Empleados asignados con los datos de su departamento");
  const empleadosAsignados: EmpleadoConDepartamento[] = await prisma.empleado.findMany({
    where: { idDepartamento: { not: null } },
    include: { departamento: true },
    orderBy: { id: "asc" },
  });
  console.table(empleadosAsignados.map(({ departamento, ...empleado }) => ({
    ...empleado,
    departamento: departamento?.nombre,
    presupuesto: departamento?.presupuesto,
    gastos: departamento?.gastos,
  })));

  console.log("\nEjercicio 26: La misma consulta ordenada por departamento, apellidos y nombre");
  const empleadosPorDepartamento: EmpleadoConDepartamento[] = await prisma.empleado.findMany({
    where: { idDepartamento: { not: null } },
    include: { departamento: true },
    orderBy: [{ departamento: { nombre: "asc" } }, { apellido1: "asc" }, { apellido2: "asc" }, { nombre: "asc" }],
  });
  console.table(empleadosPorDepartamento.map(({ departamento, ...empleado }) => ({
    ...empleado,
    departamento: departamento?.nombre,
    presupuesto: departamento?.presupuesto,
    gastos: departamento?.gastos,
  })));

  console.log("\nEjercicio 27: Departamentos con al menos un empleado");
  const departamentosConEmpleados: Pick<Departamento, "id" | "nombre">[] = await prisma.departamento.findMany({
    where: { empleados: { some: {} } },
    select: { id: true, nombre: true },
    orderBy: { id: "asc" },
  });
  console.table(departamentosConEmpleados);

  console.log("\nEjercicio 28: Saldo disponible de los departamentos con empleados");
  const departamentosParaSaldo: Departamento[] = await prisma.departamento.findMany({
    where: { empleados: { some: {} } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosParaSaldo.map(({ id, nombre, presupuesto, gastos }) =>
    ({ id, nombre, saldo: presupuesto - gastos })));

  console.log("\nEjercicio 29: Departamento de la empleada con NIF 00000006F");
  const departamentoPorNif: Pick<Departamento, "nombre">[] = await prisma.departamento.findMany({
    where: { empleados: { some: { nif: "00000006F" } } },
    select: { nombre: true },
  });
  console.table(departamentoPorNif);

  console.log("\nEjercicio 30: Departamento de Pablo Ruiz Díaz");
  const departamentoDePablo: Departamento[] = await prisma.departamento.findMany({
    where: { empleados: { some: { nombre: "Pablo", apellido1: "Ruiz", apellido2: "Díaz" } } },
    orderBy: { id: "asc" },
  });
  console.table(departamentoDePablo);

  console.log("\nEjercicio 31: Empleados de I+D");
  const empleadosInvestigacion: Empleado[] = await prisma.empleado.findMany({
    where: { departamento: { is: { nombre: "I+D" } } },
    orderBy: [{ apellido1: "asc" }, { apellido2: "asc" }, { nombre: "asc" }],
  });
  console.table(empleadosInvestigacion);

  console.log("\nEjercicio 32: Empleados de Sistemas, Contabilidad e I+D");
  const empleadosTresDepartamentos: EmpleadoConDepartamento[] = await prisma.empleado.findMany({
    where: { departamento: { is: { nombre: { in: ["Sistemas", "Contabilidad", "I+D"] } } } },
    include: { departamento: true },
    orderBy: [{ apellido1: "asc" }, { apellido2: "asc" }, { nombre: "asc" }],
  });
  console.table(empleadosTresDepartamentos.map(({ departamento, ...empleado }) =>
    ({ ...empleado, departamento: departamento?.nombre })));

  console.log("\nEjercicio 33: Empleados de departamentos con presupuesto fuera de 100000 a 200000 €");
  const empleadosFueraIntervalo: EmpleadoConDepartamento[] = await prisma.empleado.findMany({
    where: { departamento: { is: { NOT: { presupuesto: { gte: 100000, lte: 200000 } } } } },
    include: { departamento: true },
    orderBy: { id: "asc" },
  });
  console.table(empleadosFueraIntervalo.map(({ departamento, ...empleado }) =>
    ({ ...empleado, departamento: departamento?.nombre, presupuesto: departamento?.presupuesto })));

  console.log("\nEjercicio 34: Departamentos con algún empleado sin segundo apellido");
  const departamentosSinSegundoApellido: Departamento[] = await prisma.departamento.findMany({
    where: { empleados: { some: { apellido2: null } } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosSinSegundoApellido);
} finally {
  await prisma.$disconnect();
}
