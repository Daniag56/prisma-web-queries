import { PrismaClient, type Departamento, type Empleado } from "@prisma/client";

type PresupuestoAgregado = { presupuesto: number | null };
type RecuentoDepartamento = Pick<Departamento, "id" | "nombre"> & { _count: { empleados: number } };

const prisma = new PrismaClient();

try {
  console.log("D. Agregación y agrupación");

  console.log("\nEjercicio 40: Presupuesto total de la empresa");
  const suma: { _sum: PresupuestoAgregado } = await prisma.departamento.aggregate({ _sum: { presupuesto: true } });
  console.table([{ total: suma._sum.presupuesto }]);

  console.log("\nEjercicio 41: Presupuesto medio por departamento");
  const media: { _avg: PresupuestoAgregado } = await prisma.departamento.aggregate({ _avg: { presupuesto: true } });
  console.table([{ media: media._avg.presupuesto }]);

  console.log("\nEjercicio 42: Presupuesto mínimo y máximo");
  const extremos: { _min: PresupuestoAgregado; _max: PresupuestoAgregado } = await prisma.departamento.aggregate({
    _min: { presupuesto: true },
    _max: { presupuesto: true },
  });
  console.table([{ minimo: extremos._min.presupuesto, maximo: extremos._max.presupuesto }]);

  console.log("\nEjercicio 43: Departamentos con el presupuesto mínimo");
  const departamentosMinimo: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: extremos._min.presupuesto ?? 0 },
    orderBy: { id: "asc" },
  });
  console.table(departamentosMinimo);

  console.log("\nEjercicio 44: Departamentos con el presupuesto máximo");
  const departamentosMaximo: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: extremos._max.presupuesto ?? 0 },
    orderBy: { id: "asc" },
  });
  console.table(departamentosMaximo);

  console.log("\nEjercicio 45: Número de empleados de la empresa");
  const totalEmpleados: number = await prisma.empleado.count();
  console.table([{ total_empleados: totalEmpleados }]);

  console.log("\nEjercicio 46: Número de empleados con segundo apellido");
  const totalConSegundoApellido: number = await prisma.empleado.count({
    where: { apellido2: { not: null } },
  });
  console.table([{ con_segundo_apellido: totalConSegundoApellido }]);

  console.log("\nEjercicio 47: Número de empleados de cada departamento con personal");
  const recuentosConPersonal: RecuentoDepartamento[] = await prisma.departamento.findMany({
    where: { empleados: { some: {} } },
    select: { id: true, nombre: true, _count: { select: { empleados: true } } },
    orderBy: { id: "asc" },
  });
  console.table(recuentosConPersonal.map(({ nombre, _count }) => ({ nombre, numero_empleados: _count.empleados })));

  console.log("\nEjercicio 48: Departamentos con más de dos empleados");
  type GrupoDepartamento = Pick<Empleado, "idDepartamento"> & { _count: { id: number } };
  const agruparEmpleados = prisma.empleado.groupBy({
    by: ["idDepartamento"],
    where: { idDepartamento: { not: null } },
    _count: { id: true },
    having: { id: { _count: { gt: 2 } } },
    orderBy: { idDepartamento: "asc" },
  });
  const grupos: GrupoDepartamento[] = await agruparEmpleados;
  const departamentosGrandes: Pick<Departamento, "id" | "nombre">[] = await prisma.departamento.findMany({
    where: { id: { in: grupos.flatMap(({ idDepartamento }) => idDepartamento === null ? [] : [idDepartamento]) } },
    select: { id: true, nombre: true },
  });
  const departamentosPorId = new Map(departamentosGrandes.map(({ id, nombre }) => [id, nombre]));
  console.table(grupos.flatMap(({ idDepartamento, _count }) =>
    idDepartamento === null ? [] : [{ nombre: departamentosPorId.get(idDepartamento), numero_empleados: _count.id }]));

  console.log("\nEjercicio 49: Número de empleados de todos los departamentos");
  const recuentos: RecuentoDepartamento[] = await prisma.departamento.findMany({
    select: { id: true, nombre: true, _count: { select: { empleados: true } } },
    orderBy: { id: "asc" },
  });
  console.table(recuentos.map(({ nombre, _count }) => ({ nombre, numero_empleados: _count.empleados })));

  console.log("\nEjercicio 50: Número de empleados de los departamentos con presupuesto superior a 200000 €");
  const recuentosPresupuestoAlto: RecuentoDepartamento[] = await prisma.departamento.findMany({
    where: { presupuesto: { gt: 200000 } },
    select: { id: true, nombre: true, _count: { select: { empleados: true } } },
    orderBy: { id: "asc" },
  });
  console.table(recuentosPresupuestoAlto.map(({ nombre, _count }) => ({ nombre, numero_empleados: _count.empleados })));
} finally {
  await prisma.$disconnect();
}
