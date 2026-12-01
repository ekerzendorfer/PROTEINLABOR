'use strict';

const geometry=require('./geometry-support.cjs');
const cylinderSpecs=viewer=>viewer.shapes.flatMap(shape=>shape.testCylinders||[]);
const shapeSnapshot=viewer=>viewer.shapes.map(shape=>({
  geometry:geometry.geometrySnapshot(shape.renderedShapeObj),
  cylinders:geometry.plain(shape.testCylinders||[])
}));
module.exports={...geometry,fresh:geometry.freshGeometry,shapeSnapshot,cylinderSpecs};
