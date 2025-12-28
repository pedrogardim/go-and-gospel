import { Create, useForm } from "@refinedev/antd";
import { Form, Input } from "antd";

export const SkillCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Nombre de la Habilidad"
          name="skill_name"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Icono" name="icon">
          <Input />
        </Form.Item>
        <Form.Item label="Color" name="color">
          <Input />
        </Form.Item>
        <Form.Item label="Categoría" name="category">
          <Input />
        </Form.Item>
      </Form>
    </Create>
  );
};

