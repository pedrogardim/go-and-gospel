import { Create, useForm } from "@refinedev/antd";
import { Form, Input } from "antd";

export const SkillCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Nome da Habilidade"
          name="skill_name"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Ícone" name="icon">
          <Input />
        </Form.Item>
        <Form.Item label="Cor" name="color">
          <Input />
        </Form.Item>
        <Form.Item label="Categoria" name="category">
          <Input />
        </Form.Item>
      </Form>
    </Create>
  );
};

