import { Edit, useForm } from "@refinedev/antd";
import { Form, Input } from "antd";

export const AreaEdit = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Nombre del Área"
          name="area_name"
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
    </Edit>
  );
};

