import { Create, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const DocumentCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="ID Usuario"
          name="user_id"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Tipo"
          name="type"
          rules={[{ required: true }]}
        >
          <Select>
            <Select.Option value="identity">Identidad</Select.Option>
            <Select.Option value="proof_of_address">Comprobante de Domicilio</Select.Option>
            <Select.Option value="other">Otro</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item
          label="URL del Archivo"
          name="file_url"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
      </Form>
    </Create>
  );
};

