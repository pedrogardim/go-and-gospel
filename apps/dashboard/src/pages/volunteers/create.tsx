import { Create, useForm } from "@refinedev/antd";
import { Form, Input, DatePicker, Select, Switch } from "antd";
import dayjs from "dayjs";

export const VolunteerCreate = () => {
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
          label="Nombre Completo"
          name="full_name"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Fecha de Nacimiento" name="birth_date">
          <DatePicker />
        </Form.Item>
        <Form.Item label="Género" name="gender">
          <Select>
            <Select.Option value="male">Masculino</Select.Option>
            <Select.Option value="female">Femenino</Select.Option>
            <Select.Option value="other">Otro</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item label="Teléfono" name="phone">
          <Input />
        </Form.Item>
        <Form.Item label="Ciudad" name="city">
          <Input />
        </Form.Item>
        <Form.Item label="Estado" name="state">
          <Input />
        </Form.Item>
        <Form.Item label="Biografía" name="bio">
          <Input.TextArea rows={4} />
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

