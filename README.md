## Calculation and Graphics Work - Operations on texture coordinates

**Objective**: implement rotation of a texture around a user specified point.

### Variant #14 - **Conical Surface with a Directrix Curve on a Sphere** - **Rotation**

- Reuse texture mapping from Control task.
- Implement _texture scaling_ (texture coordinates) **rotation** around user specified point (as an even variant)
- It has to be possible to move the point along the surface (_u,v_) space using keyboard: **A** and **D** to move the point along _u_ parameter, **W** and **S** to move the point along _v_ parameter.

## Conical Surface with a Directrix Curve on a Sphere

A vertex of a conical surface with a directrix curve on a sphere lies _in the center of the base sphere_.\
**An arbitrary directrix curve** is placed on surface of the same sphere with a radius _a_ and is given by a _vector equation_:\
$\vec{e}_0=\vec{e}_0(u)=a(\vec{i}\cos u+\vec{j}\sin u)\cos\omega+\vec{k}a\sin\omega$, where $\omega=pu; p=const$.

A parametrical form of definition is\
$x=x(u,v)=(a+v)\cos\omega\cos u,\\ y=y(u,v)=(a+v)\cos\omega\sin u,\\ z=z(u,v)=(a+v)\sin\omega$.

A conical surface:

- will be _inside_ the base sphere if $v<0$;
- will be _outside_ the base sphere if $v>0$.

In both cases, a directrix curve is placed on the sphere with radius _a_.\
The surface is given in lines of principal curvatures $u$, $v$.

## WebGL

Project that accompanies VGGI credit module.

Visit vggi-kpi.blogspot.com for more information
