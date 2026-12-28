import { PrismaClient, type Departamento, type Empleado } from "@prisma/client";

const prisma = new PrismaClient();

try {
  console.log("A. Consultas sobre una tabla");

  console.log("\nEjercicio 1: Todos los datos de los empleados");
  const empleados: Empleado[] = await prisma.empleado.findMany({
    orderBy: { id: "asc" },
  });
  console.table(empleados);

  console.log("\nEjercicio 2: Nombre y apellidos de cada empleado");
  const nombresEmpleados: Pick<Empleado, "nombre" | "apellido1" | "apellido2">[] = await prisma.empleado.findMany({
    select: { nombre: true, apellido1: true, apellido2: true },
    orderBy: { id: "asc" },
  });
  console.table(nombresEmpleados);

  console.log("\nEjercicio 3: Primeros apellidos sin duplicados");
  const primerosApellidos: Pick<Empleado, "apellido1">[] = await prisma.empleado.findMany({
    select: { apellido1: true },
    distinct: ["apellido1"],
    orderBy: { apellido1: "asc" },
  });
  console.table(primerosApellidos);

  console.log("\nEjercicio 4: Identificadores de departamento sin repetición");
  const idsDepartamento: Pick<Empleado, "idDepartamento">[] = await prisma.empleado.findMany({
    select: { idDepartamento: true },
    distinct: ["idDepartamento"],
    orderBy: { idDepartamento: "asc" },
  });
  console.table(idsDepartamento);

  console.log("\nEjercicio 5: Nombre completo en una columna");
  const nombresCompletos = empleados.map(({ nombre, apellido1, apellido2 }) => ({
    nombre_completo: apellido2 === null ? `${nombre} ${apellido1}` : `${nombre} ${apellido1} ${apellido2}`,
  }));
  console.table(nombresCompletos);

  console.log("\nEjercicio 6: Nombre completo en mayúsculas y en minúsculas");
  console.table(nombresCompletos.map(({ nombre_completo }) => ({
    mayusculas: nombre_completo.toUpperCase(),
    minusculas: nombre_completo.toLowerCase(),
  })));

  console.log("\nEjercicio 7: NIF separado en número y letra");
  const nifs: Pick<Empleado, "id" | "nif">[] = await prisma.empleado.findMany({
    select: { id: true, nif: true },
    orderBy: { id: "asc" },
  });
  console.table(nifs.map(({ id, nif }) => ({ id, numero: nif.slice(0, -1), letra: nif.slice(-1) })));

  console.log("\nEjercicio 8: Saldo disponible de cada departamento");
  const departamentos: Departamento[] = await prisma.departamento.findMany({
    orderBy: { id: "asc" },
  });
  const saldos = departamentos.map(({ id, nombre, presupuesto, gastos }) =>
    ({ id, nombre, saldo: presupuesto - gastos }));
  console.table(saldos);

  console.log("\nEjercicio 9: Departamentos por saldo disponible, de menor a mayor");
  console.table([...saldos].sort((a, b) => a.saldo - b.saldo || a.id - b.id));

  console.log("\nEjercicio 10: Nombres de departamentos de A a Z y de Z a A");
  const nombresAscendente: Pick<Departamento, "nombre">[] = await prisma.departamento.findMany({
    select: { nombre: true },
    orderBy: { nombre: "asc" },
  });
  console.table(nombresAscendente);
  const nombresDescendente: Pick<Departamento, "nombre">[] = await prisma.departamento.findMany({
    select: { nombre: true },
    orderBy: { nombre: "desc" },
  });
  console.table(nombresDescendente);

  console.log("\nEjercicio 11: Empleados ordenados por apellidos y nombre");
  const empleadosOrdenados: Empleado[] = await prisma.empleado.findMany({
    orderBy: [{ apellido1: "asc" }, { apellido2: "asc" }, { nombre: "asc" }],
  });
  console.table(empleadosOrdenados);

  console.log("\nEjercicio 12: Tres departamentos con mayor y con menor presupuesto");
  const mayorPresupuesto: Departamento[] = await prisma.departamento.findMany({
    orderBy: [{ presupuesto: "desc" }, { id: "asc" }],
    take: 3,
  });
  console.table(mayorPresupuesto);
  const menorPresupuesto: Departamento[] = await prisma.departamento.findMany({
    orderBy: [{ presupuesto: "asc" }, { id: "asc" }],
    take: 3,
  });
  console.table(menorPresupuesto);

  console.log("\nEjercicio 13: Dos departamentos con mayor y con menor gasto");
  const mayorGasto: Departamento[] = await prisma.departamento.findMany({
    orderBy: [{ gastos: "desc" }, { id: "asc" }],
    take: 2,
  });
  console.table(mayorGasto);
  const menorGasto: Departamento[] = await prisma.departamento.findMany({
    orderBy: [{ gastos: "asc" }, { id: "asc" }],
    take: 2,
  });
  console.table(menorGasto);

  console.log("\nEjercicio 14: Cinco empleados desde la tercera posición");
  const cincoEmpleados: Empleado[] = await prisma.empleado.findMany({
    orderBy: { id: "asc" },
    skip: 2,
    take: 5,
  });
  console.table(cincoEmpleados);

  console.log("\nEjercicio 15: Departamentos con presupuesto de al menos 150000 €");
  const presupuestoAlto: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: { gte: 150000 } },
    orderBy: { id: "asc" },
  });
  console.table(presupuestoAlto);

  console.log("\nEjercicio 16: Departamentos que han gastado menos de 5000 €");
  const gastoBajo: Departamento[] = await prisma.departamento.findMany({
    where: { gastos: { lt: 5000 } },
    orderBy: { id: "asc" },
  });
  console.table(gastoBajo);

  console.log("\nEjercicio 17: Departamentos con presupuesto entre 100000 y 200000 €");
  const dentroIntervalo: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: { gte: 100000, lte: 200000 } },
    orderBy: { id: "asc" },
  });
  console.table(dentroIntervalo);

  console.log("\nEjercicio 18: Departamentos con presupuesto fuera de ese intervalo");
  const fueraIntervalo: Departamento[] = await prisma.departamento.findMany({
    where: { NOT: { presupuesto: { gte: 100000, lte: 200000 } } },
    orderBy: { id: "asc" },
  });
  console.table(fueraIntervalo);

  console.log("\nEjercicio 19: Gastos superiores, inferiores e iguales al presupuesto");
  const gastosSuperiores: Departamento[] = await prisma.departamento.findMany({
    where: { gastos: { gt: prisma.departamento.fields.presupuesto } },
    orderBy: { id: "asc" },
  });
  console.table(gastosSuperiores);
  const gastosInferiores: Departamento[] = await prisma.departamento.findMany({
    where: { gastos: { lt: prisma.departamento.fields.presupuesto } },
    orderBy: { id: "asc" },
  });
  console.table(gastosInferiores);
  const gastosIguales: Departamento[] = await prisma.departamento.findMany({
    where: { gastos: { equals: prisma.departamento.fields.presupuesto } },
    orderBy: { id: "asc" },
  });
  console.table(gastosIguales);

  console.log("\nEjercicio 20: Empleados sin segundo apellido y con segundo apellido");
  const sinSegundoApellido: Empleado[] = await prisma.empleado.findMany({
    where: { apellido2: null },
    orderBy: { id: "asc" },
  });
  console.table(sinSegundoApellido);
  const conSegundoApellido: Empleado[] = await prisma.empleado.findMany({
    where: { apellido2: { not: null } },
    orderBy: { id: "asc" },
  });
  console.table(conSegundoApellido);

  console.log("\nEjercicio 21: Empleados con segundo apellido López");
  const empleadosLopez: Empleado[] = await prisma.empleado.findMany({
    where: { apellido2: "López" },
    orderBy: { id: "asc" },
  });
  console.table(empleadosLopez);

  console.log("\nEjercicio 22: Empleados con segundo apellido Díaz o Moreno");
  const empleadosDiazMoreno: Empleado[] = await prisma.empleado.findMany({
    where: { OR: [{ apellido2: "Díaz" }, { apellido2: "Moreno" }] },
    orderBy: { id: "asc" },
  });
  console.table(empleadosDiazMoreno);

  console.log("\nEjercicio 23: Empleados del departamento 3");
  const empleadosDepartamento3: Pick<Empleado, "nombre" | "apellido1" | "apellido2" | "nif">[] = await prisma.empleado.findMany({
    where: { idDepartamento: 3 },
    select: { nombre: true, apellido1: true, apellido2: true, nif: true },
    orderBy: { id: "asc" },
  });
  console.table(empleadosDepartamento3);

  console.log("\nEjercicio 24: Empleados de los departamentos 2, 4 y 5");
  const empleadosVariosDepartamentos: Pick<Empleado, "nombre" | "apellido1" | "apellido2" | "nif">[] = await prisma.empleado.findMany({
    where: { idDepartamento: { in: [2, 4, 5] } },
    select: { nombre: true, apellido1: true, apellido2: true, nif: true },
    orderBy: { id: "asc" },
  });
  console.table(empleadosVariosDepartamentos);
} finally {
  await prisma.$disconnect();
}
