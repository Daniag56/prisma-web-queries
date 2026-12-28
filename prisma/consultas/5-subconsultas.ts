import { PrismaClient, type Departamento, type Empleado } from "@prisma/client";

type PresupuestoAgregado = { presupuesto: number | null };

const prisma = new PrismaClient();

try {
  console.log("E. Consultas en varios pasos y filtros de existencia");

  console.log("\nEjercicio 51: Empleados de Sistemas a partir del id del departamento");
  const sistemas: Pick<Departamento, "id"> | null = await prisma.departamento.findFirst({
    where: { nombre: "Sistemas" },
    select: { id: true },
  });
  const empleadosSistemas: Empleado[] = sistemas === null ? [] : await prisma.empleado.findMany({
    where: { idDepartamento: sistemas.id },
    orderBy: { id: "asc" },
  });
  console.table(empleadosSistemas);

  console.log("\nEjercicio 52: Departamentos que alcanzan el presupuesto máximo");
  const maximo: { _max: PresupuestoAgregado } = await prisma.departamento.aggregate({ _max: { presupuesto: true } });
  const departamentosMaximo: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: maximo._max.presupuesto ?? 0 },
    orderBy: { id: "asc" },
  });
  console.table(departamentosMaximo);

  console.log("\nEjercicio 53: Departamentos que alcanzan el presupuesto mínimo");
  const minimo: { _min: PresupuestoAgregado } = await prisma.departamento.aggregate({ _min: { presupuesto: true } });
  const departamentosMinimo: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: minimo._min.presupuesto ?? 0 },
    orderBy: { id: "asc" },
  });
  console.table(departamentosMinimo);

  console.log("\nEjercicio 54: Departamentos con presupuesto superior a la media");
  const media: { _avg: PresupuestoAgregado } = await prisma.departamento.aggregate({ _avg: { presupuesto: true } });
  const departamentosSobreMedia: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: { gt: media._avg.presupuesto ?? 0 } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosSobreMedia);

  console.log("\nEjercicio 55: Departamentos con y sin empleados, con in y notIn");
  const agruparDepartamentos = prisma.empleado.groupBy({
    by: ["idDepartamento"],
    where: { idDepartamento: { not: null } },
  });
  const departamentosAsignados: Pick<Empleado, "idDepartamento">[] = await agruparDepartamentos;
  const ids: number[] = departamentosAsignados.flatMap(({ idDepartamento }) =>
    idDepartamento === null ? [] : [idDepartamento]);
  const departamentosIn: Departamento[] = await prisma.departamento.findMany({
    where: { id: { in: ids } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosIn);
  const departamentosNotIn: Departamento[] = await prisma.departamento.findMany({
    where: { id: { notIn: ids } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosNotIn);

  console.log("\nEjercicio 56: Departamentos con y sin empleados, con some y none");
  const departamentosConEmpleados: Departamento[] = await prisma.departamento.findMany({
    where: { empleados: { some: {} } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosConEmpleados);
  const departamentosSinEmpleados: Departamento[] = await prisma.departamento.findMany({
    where: { empleados: { none: {} } },
    orderBy: { id: "asc" },
  });
  console.table(departamentosSinEmpleados);

  console.log("\nEjercicio 57: Presupuesto mayor que el de algún otro y mayor o igual que todos");
  const mayorQueAlguno: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: { gt: minimo._min.presupuesto ?? 0 } },
    orderBy: { id: "asc" },
  });
  console.table(mayorQueAlguno);
  const mayorOIgualQueTodos: Departamento[] = await prisma.departamento.findMany({
    where: { presupuesto: { gte: maximo._max.presupuesto ?? 0 } },
    orderBy: { id: "asc" },
  });
  console.table(mayorOIgualQueTodos);
} finally {
  await prisma.$disconnect();
}
