import { Create, useForm } from "@refinedev/antd";
import { Form, Input, Switch } from "antd";

export const OrganizationCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="ID Usuário"
          name="user_id"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Nome da Organização"
          name="org_name"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Site Web" name="website">
          <Input />
        </Form.Item>
        <Form.Item label="CNPJ" name="cnpj">
          <Input />
        </Form.Item>
        <Form.Item label="Descrição" name="description">
          <Input.TextArea rows={4} />
        </Form.Item>
        <Form.Item label="Endereço" name="location_address">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item label="Verificado" name="is_verified" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="URL da Foto" name="photo_url">
          <Input />
        </Form.Item>
      </Form>
    </Create>
  );
};

