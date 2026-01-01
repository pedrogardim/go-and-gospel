import { Create, useForm } from "@refinedev/antd";
import { Form, Input, DatePicker, Select, Switch } from "antd";

export const VolunteerCreate = () => {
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
          label="Nome Completo"
          name="full_name"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Data de Nascimento" name="birth_date">
          <DatePicker />
        </Form.Item>
        <Form.Item label="Gênero" name="gender">
          <Select>
            <Select.Option value="male">Masculino</Select.Option>
            <Select.Option value="female">Feminino</Select.Option>
            <Select.Option value="other">Outro</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item label="Telefone" name="phone">
          <Input />
        </Form.Item>
        <Form.Item label="Cidade" name="city">
          <Input />
        </Form.Item>
        <Form.Item label="Estado" name="state">
          <Input />
        </Form.Item>
        <Form.Item label="Biografia" name="bio">
          <Input.TextArea rows={4} />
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

