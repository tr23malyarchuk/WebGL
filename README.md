## Control Task - Texturing

### Variant #14 - **Conical Surface with a Directrix Curve on a Sphere** - **Normal Prioritization**

- Extend the PA #2 project on a branch named `ControlTask`.
- Render the surface with **three textures**:
  - **Diffuse texture** — modulates the diffuse lighting component.
  - **Specular texture** — modulates the specular lighting component.
  - **Normal texture** — provides per-pixel normal data for normal mapping.
- Implement **Gram–Schmidt orthogonalization** for the tangent-space basis.
- As per variant, give **priority to the normal vector** during Gram-Schmidt orthogonalization.
- Hint:
  - Install MSVS code *Live Server* extension to serve project files;
  - Use GIMP normal map plugin to create normals texture if you use Linux;
  - Use PS Filter->3D->Generate normal map to create normals texture if you use Windows.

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
