import { Create, useForm } from "@refinedev/antd";
import { Form, Input, Switch } from "antd";

export const OrganizationCreate = () => {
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
          label="Nombre de la Organización"
          name="org_name"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Sitio Web" name="website">
          <Input />
        </Form.Item>
        <Form.Item label="CNPJ" name="cnpj">
          <Input />
        </Form.Item>
        <Form.Item label="Descripción" name="description">
          <Input.TextArea rows={4} />
        </Form.Item>
        <Form.Item label="Dirección" name="location_address">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item label="Verificado" name="is_verified" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="URL Foto" name="photo_url">
          <Input />
        </Form.Item>
      </Form>
    </Create>
  );
};

